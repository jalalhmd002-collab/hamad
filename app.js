    // =========================================================================
    // إدارة الوضع الليلي الدافئ الناعم (Warm Soft Gray Mode) والتبديل (تلقائي / نهاري / ليلي)
    // =========================================================================
    const THEME_STORAGE_KEY = 'AbuHazem_Theme_v1';

    function getSavedTheme() {
      try {
        const val = localStorage.getItem(THEME_STORAGE_KEY);
        if (val === 'light' || val === 'dark' || val === 'auto') return val;
      } catch (e) {}
      return 'auto';
    }

    function updateThemeUI(mode, isDark) {
      const modeConfigs = {
        auto: {
          icon: '<svg class="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
          text: 'تلقائي',
          title: 'المظهر: تلقائي (يتبع النظام)'
        },
        light: {
          icon: '<svg class="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>',
          text: 'نهاري',
          title: 'المظهر: نهاري'
        },
        dark: {
          icon: '<svg class="w-3.5 h-3.5 text-sky-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
          text: 'ليلي',
          title: 'المظهر: ليلي (رمادي دافئ)'
        }
      };
      const cfg = modeConfigs[mode] || modeConfigs.auto;

      // Header button
      const btn = document.getElementById('btn-theme-toggle');
      if (btn) btn.title = cfg.title;
      const iconEl = document.getElementById('themeToggleIcon');
      if (iconEl) iconEl.innerHTML = cfg.icon;
      const textEl = document.getElementById('themeToggleText');
      if (textEl) textEl.textContent = cfg.text;

      // Drawer menu button
      const drawerIcon = document.getElementById('drawerThemeIcon');
      if (drawerIcon) drawerIcon.innerHTML = cfg.icon;
      const drawerText = document.getElementById('drawerThemeText');
      if (drawerText) drawerText.textContent = cfg.text;
    }

    function applyTheme(mode, showNotification = false) {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = mode === 'dark' || (mode === 'auto' && prefersDark);

      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.setAttribute('data-theme', mode);

      try {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
      } catch (e) {}

      updateThemeUI(mode, isDark);

      // Re-render chart if on dashboard tab to refresh colors (only on interactive toggle)
      if (showNotification && typeof state !== 'undefined' && state && state.activeTab === 'dashboard' && typeof renderDashboard === 'function') {
        const canEl = document.getElementById('dash-chart-branches');
        if (canEl && typeof canEl.getContext === 'function') {
          renderDashboard();
        }
      }

      if (showNotification && typeof showToast === 'function') {
        const msgs = {
          auto: prefersDark ? 'المظهر: تلقائي (الوضع الليلي حسب النظام)' : 'المظهر: تلقائي (الوضع النهاري حسب النظام)',
          light: 'تم تفعيل الوضع النهاري',
          dark: 'تم تفعيل الوضع الليلي الدافئ'
        };
        showToast(msgs[mode] || 'تم تغيير المظهر');
      }
    }

    function cycleTheme() {
      const cur = getSavedTheme();
      const next = cur === 'auto' ? 'light' : (cur === 'light' ? 'dark' : 'auto');
      applyTheme(next, true);
    }

    function initTheme() {
      const saved = getSavedTheme();
      applyTheme(saved, false);

      if (window.matchMedia) {
        const mql = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = (e) => {
          if (getSavedTheme() === 'auto') {
            document.documentElement.classList.toggle('dark', e.matches);
            updateThemeUI('auto', e.matches);
            if (typeof state !== 'undefined' && state && state.activeTab === 'dashboard' && typeof renderDashboard === 'function') {
              renderDashboard();
            }
          }
        };
        if (mql.addEventListener) mql.addEventListener('change', handler);
        else if (mql.addListener) mql.addListener(handler);
      }
    }

        function switchTab(tabId) {
      if (tabId === 'approvals' && !state.isAdmin) return;
      if (!SECTIONS_CONFIG.some(s => s.id === tabId)) return;
      state.activeTab = tabId;

      // Update horizontal tabs active state
      document.querySelectorAll('#desktop-tabs-nav .tab-btn').forEach(btn => {
        const isAct = btn.dataset.tab === tabId;
        btn.classList.toggle('active', isAct);
        if (isAct) {
          btn.classList.remove('text-slate-600', 'hover:bg-slate-100');
          try {
            btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
          } catch (e) {}
        } else {
          if (!btn.classList.contains('text-amber-700')) {
            btn.classList.add('text-slate-600');
          }
        }
      });

      document.querySelectorAll('#mobileBottomNav .bottom-nav-btn[data-bottom-tab]').forEach(btn => {
        const isAct = btn.dataset.bottomTab === tabId;
        btn.classList.toggle('active', isAct);
        btn.classList.toggle('text-sky-700', isAct);
        btn.classList.toggle('bg-sky-50/80', isAct);
        btn.classList.toggle('text-slate-600', !isAct);
      });

      const bottomFixedTabs = ['families', 'individuals', 'women', 'deceased', 'injured'];
      const btnMoreTab = document.getElementById('btn-bottom-nav-more');
      if (btnMoreTab) {
        const isMoreActive = !bottomFixedTabs.includes(tabId) && tabId !== 'dashboard';
        btnMoreTab.classList.toggle('active', isMoreActive);
        btnMoreTab.classList.toggle('text-sky-700', isMoreActive);
        btnMoreTab.classList.toggle('bg-sky-50/80', isMoreActive);
        btnMoreTab.classList.toggle('text-slate-600', !isMoreActive);
      }

      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      const targetPanel = document.getElementById('tab-' + tabId);
      if (targetPanel) targetPanel.classList.remove('hidden');

      // إخفاء وتنظيف القوائم المنسدلة العائمة عند تغيير التبويب
      if (typeof cleanupModalComboboxes === 'function') {
        cleanupModalComboboxes(null, false);
      }
      document.querySelectorAll('.app-select-dropdown').forEach(d => d.classList.add('hidden'));

      if (tabId === 'dashboard') renderDashboard();
      else if (tabId === 'families') renderFamilies();
      else if (tabId === 'individuals') renderIndividuals();
      else if (tabId === 'special') renderSpecial();
      else if (tabId === 'education') renderEducation();
      else if (tabId === 'housing') renderHousing();
      else if (tabId === 'work') renderWork();
      else if (tabId === 'women') renderWomen();
      else if (tabId === 'deceased') renderDeceased();
      else if (tabId === 'orphans') renderOrphans();
      else if (tabId === 'injured') renderInjured();
      else if (tabId === 'prisoners') renderPrisoners();
      else if (tabId === 'abroad') renderAbroad();
      else if (tabId === 'approvals') renderApprovals();

      renderJhMenuItems();
      closeJhMenu();
    }

    function renderJhMenuItems() {
      // Update active state in unified menu
      document.querySelectorAll('.menu-nav-btn[data-nav-target]').forEach(btn => {
        const isAct = btn.dataset.navTarget === state.activeTab;
        btn.classList.toggle('active', isAct);
        const dot = btn.querySelector('.active-indicator');
        if (dot) dot.classList.toggle('hidden', !isAct);
      });

      // Update pending badge
      const pendingCount = (state.pendingEdits || []).filter(r => r.status === 'pending').length;
      const bEl = document.getElementById('menuApprovalsPendingBadge');
      if (bEl) {
        bEl.textContent = String(pendingCount);
        bEl.classList.toggle('hidden', !state.isAdmin || pendingCount === 0);
      }
    }

    function openJhMenu() { renderJhMenuItems(); openModalEl('jh-nav-menu-modal'); }
    function closeJhMenu() { closeModalEl('jh-nav-menu-modal'); }
    function toggleJhMenu() {
      const modal = document.getElementById('jh-nav-menu-modal');
      if (modal && !modal.classList.contains('hidden')) closeJhMenu();
      else openJhMenu();
    }

    const ONBOARDING_KEY = 'jh_onboarding_seen_v1';
    function checkOnboarding() {
      try {
        const seen = localStorage.getItem(ONBOARDING_KEY);
        const tip = document.getElementById('jh-onboarding-tooltip');
        if (!seen && tip) {
          tip.classList.remove('hidden');
          const jhBtn = document.getElementById('btn-jh-logo');
          if (jhBtn) jhBtn.classList.add('ring-4', 'ring-sky-400/40');
        }
      } catch(e) {}
    }
    function dismissOnboarding() {
      const tip = document.getElementById('jh-onboarding-tooltip');
      if (tip) tip.classList.add('hidden');
      const jhBtn = document.getElementById('btn-jh-logo');
      if (jhBtn) jhBtn.classList.remove('ring-4', 'ring-sky-400/40');
      try { localStorage.setItem(ONBOARDING_KEY, 'true'); } catch(e) {}
    }

    // =========================================================================
    // شاشة الرسالة الترحيبية القابلة للتحكم (بدون باركود)
    // =========================================================================
    let welcomeAutoCloseTimer = null;

    function syncWelcomeControlsUI() {
      const tog = document.getElementById('adminWelcomeToggle');
      const txt = document.getElementById('adminWelcomeTextarea');
      if (tog) tog.checked = Boolean(state.welcomeSettings && state.welcomeSettings.enabled);
      if (txt && document.activeElement !== txt) {
        txt.value = (state.welcomeSettings && state.welcomeSettings.message) ? state.welcomeSettings.message : '';
      }
      const manualBtn = document.getElementById('btn-open-welcome-manual');
      if (manualBtn) {
        const hasMsg = Boolean(state.welcomeSettings && state.welcomeSettings.message && state.welcomeSettings.message.trim());
        manualBtn.classList.toggle('hidden', !state.isAdmin && !(state.welcomeSettings && state.welcomeSettings.enabled && hasMsg));
      }
    }

    // =========================================================================
    // إدارة أيقونة وشعار البرنامج المخصص (Custom App Icon & Favicon)
    // =========================================================================
    const STORAGE_APP_ICON_KEY = 'app_custom_icon_v1';
    let pendingAppIconData = null;

    function getSavedAppIcon() {
      try {
        return localStorage.getItem(STORAGE_APP_ICON_KEY) || (typeof state === 'object' && state ? state.appIcon : null) || null;
      } catch (e) {
        return null;
      }
    }

    function applyAppIcon(iconUrl) {
      // 1. Favicon in browser tab
      const targetFavicon = iconUrl || './icon.svg';
      let fav = document.getElementById('app-favicon') || document.querySelector("link[rel*='icon']");
      if (fav) {
        fav.href = targetFavicon;
      } else {
        fav = document.createElement('link');
        fav.id = 'app-favicon';
        fav.rel = 'icon';
        fav.href = targetFavicon;
        document.head.appendChild(fav);
      }
      const appleFav = document.getElementById('app-apple-icon') || document.querySelector("link[rel='apple-touch-icon']");
      if (appleFav) {
        appleFav.href = targetFavicon;
      }

      // 2. Program Logo in Header Button
      const headerBtn = document.getElementById('btn-jh-logo');
      if (headerBtn) {
        if (iconUrl) {
          headerBtn.innerHTML = `<img src="${iconUrl}" alt="شعار البرنامج" class="w-full h-full object-cover rounded-[10px]" />`;
          headerBtn.classList.add('overflow-hidden', 'p-0.5');
        } else {
          headerBtn.innerHTML = 'JH';
          headerBtn.classList.remove('overflow-hidden', 'p-0.5');
        }
      }

      // 3. Program Logo in Navigation Drawer Menu
      const menuBadge = document.getElementById('jh-menu-logo-badge');
      if (menuBadge) {
        if (iconUrl) {
          menuBadge.innerHTML = `<img src="${iconUrl}" alt="شعار البرنامج" class="w-full h-full object-cover rounded-lg" />`;
          menuBadge.classList.remove('bg-sky-600', 'text-white');
        } else {
          menuBadge.innerHTML = 'JH';
          menuBadge.classList.add('bg-sky-600', 'text-white');
        }
      }
    }

    function updateAppIconPreview(iconUrl, fileName = null) {
      const defaultBadge = document.getElementById('app-icon-preview-default');
      const previewImg = document.getElementById('app-icon-preview-img');
      const statusText = document.getElementById('app-icon-preview-status');
      if (iconUrl) {
        if (previewImg) {
          previewImg.src = iconUrl;
          previewImg.classList.remove('hidden');
        }
        if (defaultBadge) defaultBadge.classList.add('hidden');
        if (statusText) {
          statusText.textContent = fileName ? `الصورة المحددة: ${fileName}` : 'أيقونة البرنامج الحالية المخصصة';
        }
      } else {
        if (previewImg) {
          previewImg.src = '';
          previewImg.classList.add('hidden');
        }
        if (defaultBadge) defaultBadge.classList.remove('hidden');
        if (statusText) {
          statusText.textContent = 'الأيقونة الافتراضية للبرنامج (JH)';
        }
      }
    }

    function openAppIconModal() {
      const currentIcon = getSavedAppIcon();
      pendingAppIconData = currentIcon;
      updateAppIconPreview(currentIcon);
      const fileInput = document.getElementById('app-icon-file-input');
      if (fileInput) fileInput.value = '';
      openModalEl('modal-app-icon');
    }

    function closeAppIconModal() {
      pendingAppIconData = null;
      closeModalEl('modal-app-icon');
    }

    function processAppIconFile(file) {
      if (!file) return;
      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon', 'image/webp'];
      const ext = (file.name || '').split('.').pop().toLowerCase();
      if (!validTypes.includes(file.type) && !['png', 'jpg', 'jpeg', 'svg', 'ico', 'webp'].includes(ext)) {
        showToast('يرجى اختيار ملف صورة صالح (PNG, JPG, SVG, ICO, WEBP)', 'error');
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        showToast('حجم الصورة كبير جداً؛ يرجى اختيار صورة أقل من 3 ميغابايت', 'error');
        return;
      }
      const isSvg = file.type === 'image/svg+xml' || ext === 'svg';
      const reader = new FileReader();
      reader.onload = function(e) {
        const rawUrl = e.target.result;
        // إذا كان ملف SVG وحجم نصه البرمجي خفيف ويتسع في خلية Google Sheet (< 25,000 حرف)
        if (isSvg && typeof rawUrl === 'string' && rawUrl.length < 25000) {
          pendingAppIconData = rawUrl;
          updateAppIconPreview(rawUrl, file.name);
          return;
        }
        const img = new Image();
        img.onload = function() {
          try {
            // أبعاد قصوى 128x128 بكسل لضمان خفة الأيقونة وملاءمتها لخلية Google Sheet (< 35,000 حرف)
            const maxDim = 128;
            const w = img.naturalWidth || img.width;
            const h = img.naturalHeight || img.height;
            const canvas = document.createElement('canvas');
            canvas.width = maxDim;
            canvas.height = maxDim;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, maxDim, maxDim);
            const scale = Math.min(maxDim / w, maxDim / h);
            const nw = Math.max(1, Math.round(w * scale));
            const nh = Math.max(1, Math.round(h * scale));
            const dx = Math.round((maxDim - nw) / 2);
            const dy = Math.round((maxDim - nh) / 2);
            ctx.drawImage(img, dx, dy, nw, nh);

            // ضغط WebP عالي الكفاءة مع الاحتياط لـ PNG
            let optimizedUrl = '';
            try {
              optimizedUrl = canvas.toDataURL('image/webp', 0.82);
              if (!optimizedUrl.startsWith('data:image/webp')) {
                optimizedUrl = canvas.toDataURL('image/png');
              }
            } catch (_) {
              optimizedUrl = canvas.toDataURL('image/png');
            }

            // ضمان ألا يتجاوز الحجم 35,000 حرف بأي حال
            if (optimizedUrl.length > 35000) {
              try {
                optimizedUrl = canvas.toDataURL('image/webp', 0.65);
              } catch (_) {}
            }
            if (optimizedUrl.length > 35000) {
              try {
                optimizedUrl = canvas.toDataURL('image/jpeg', 0.7);
              } catch (_) {}
            }

            pendingAppIconData = optimizedUrl;
            updateAppIconPreview(optimizedUrl, file.name);
          } catch(err) {
            pendingAppIconData = rawUrl;
            updateAppIconPreview(rawUrl, file.name);
          }
        };
        img.onerror = function() {
          pendingAppIconData = rawUrl;
          updateAppIconPreview(rawUrl, file.name);
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    }

    async function saveAppIconChoice() {
      try {
        if (pendingAppIconData) {
          localStorage.setItem(STORAGE_APP_ICON_KEY, pendingAppIconData);
          if (typeof state === 'object' && state) state.appIcon = pendingAppIconData;
          applyAppIcon(pendingAppIconData);
          showToast('تم حفظ وتطبيق أيقونة وشعار البرنامج بنجاح', 'success');

          // مزامنة الأيقونة الجديدة مع السحابة (Google Sheet) لجميع المستخدمين
          if (state.isAdmin && typeof callGasPost === 'function' && getGasUrl() && navigator.onLine) {
            try {
              const resp = await callGasPost({ action: 'save_app_icon', token: state.adminToken, appIcon: pendingAppIconData });
              if (resp && resp.ok) {
                showToast('تمت مزامنة أيقونة البرنامج مع السحابة لجميع المستخدمين', 'success');
              } else if (resp && resp.error) {
                showToast(resp.error, 'warning');
              }
            } catch (e) {
              console.warn('Failed to sync app icon to cloud:', e);
            }
          }
        } else {
          localStorage.removeItem(STORAGE_APP_ICON_KEY);
          if (typeof state === 'object' && state) state.appIcon = null;
          applyAppIcon(null);
          showToast('تم اعتماد الأيقونة الافتراضية (JH)', 'info');

          // مزامنة استعادة الأيقونة الافتراضية مع السحابة (Google Sheet)
          if (state.isAdmin && typeof callGasPost === 'function' && getGasUrl() && navigator.onLine) {
            try {
              const resp = await callGasPost({ action: 'save_app_icon', token: state.adminToken, appIcon: '' });
              if (resp && resp.ok) {
                showToast('تمت استعادة الأيقونة الافتراضية في السحابة', 'success');
              }
            } catch (e) {
              console.warn('Failed to sync app icon reset to cloud:', e);
            }
          }
        }
        if (typeof saveStateToStorage === 'function') {
          saveStateToStorage().catch(() => {});
        }
      } catch (err) {
        console.warn('Error saving app icon:', err);
      }
      closeAppIconModal();
    }

    async function resetAppIconChoice() {
      pendingAppIconData = null;
      try {
        localStorage.removeItem(STORAGE_APP_ICON_KEY);
        if (typeof state === 'object' && state) state.appIcon = null;
        applyAppIcon(null);
        if (typeof saveStateToStorage === 'function') {
          saveStateToStorage().catch(() => {});
        }
        // مزامنة استعادة الأيقونة الافتراضية مع السحابة
        if (state.isAdmin && typeof callGasPost === 'function' && getGasUrl() && navigator.onLine) {
          try {
            const resp = await callGasPost({ action: 'save_app_icon', token: state.adminToken, appIcon: '' });
            if (resp && resp.ok) {
              showToast('تمت استعادة الأيقونة الافتراضية في السحابة', 'success');
            }
          } catch (e) {
            console.warn('Failed to sync reset app icon to cloud:', e);
          }
        }
      } catch(err) {}
      updateAppIconPreview(null);
      showToast('تمت استعادة الأيقونة الافتراضية (JH) بنجاح', 'success');
      closeAppIconModal();
    }

    function openWelcomeModal(customMsg = null) {
      if (welcomeAutoCloseTimer) { clearTimeout(welcomeAutoCloseTimer); welcomeAutoCloseTimer = null; }
      const msg = customMsg !== null ? customMsg : (state.welcomeSettings?.message || '');
      if (!msg) return;
      const el = document.getElementById('welcomeMessageText');
      if (el) el.textContent = msg;
      openModalEl('welcomeModal');
      welcomeAutoCloseTimer = setTimeout(() => {
        closeModalEl('welcomeModal');
      }, 30000);
    }

    function calcAgeFromDob(dobStr) {
      if (!dobStr) return null;
      const raw = toEnglishDigits(String(dobStr)).trim();
      if (!raw || raw === '11/11/1111' || raw === '1111-11-11') return null;
      let d = null;
      const dmy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:\s.*)?$/);
      if (dmy) {
        const day = Number(dmy[1]), month = Number(dmy[2]), year = Number(dmy[3]);
        if (year >= 1900 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
          d = new Date(year, month - 1, day);
        }
      } else {
        const ymd = raw.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s].*)?$/);
        if (ymd) {
          const year = Number(ymd[1]), month = Number(ymd[2]), day = Number(ymd[3]);
          if (year >= 1900 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
            d = new Date(year, month - 1, day);
          }
        } else {
          const parsed = new Date(raw);
          if (!isNaN(parsed.getTime()) && parsed.getFullYear() >= 1900) d = parsed;
        }
      }
      if (!d || isNaN(d.getTime()) || d.getFullYear() < 1900) return null;
      const now = new Date();
      if (d > now) return null;
      let age = now.getFullYear() - d.getFullYear();
      const m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
      return Math.max(0, age);
    }

    function refreshAllAges() {
      state.individuals.forEach(ind => {
        const calc = calcAgeFromDob(ind.dob);
        if (calc !== null) ind.age = calc;
        if (ind.age !== null && ind.age !== undefined && ind.age !== '') {
          const curAge = Number(ind.age);
          const curEdu = (ind.eduLevel === '' || ind.eduLevel === null || ind.eduLevel === undefined) ? null : Number(ind.eduLevel);
          if (curEdu !== null && curEdu >= 0 && curEdu <= 2 && curAge >= 6 && curAge <= 17) {
            let targetEdu = curEdu;
            if (curAge <= 11) targetEdu = 1;
            else if (curAge <= 14) targetEdu = 2;
            else targetEdu = 3;
            if (targetEdu > curEdu) { ind.eduLevel = targetEdu; ind.enrolled = 1; }
          }
        }
      });
    }

    function getEffectiveAge(ind) {
      if (ind && ind.dob && ind.dob !== '11/11/1111') {
        const calc = calcAgeFromDob(ind.dob);
        if (calc !== null) return calc;
      }
      const a = Number(ind?.age);
      return !isNaN(a) ? a : 0;
    }

    const DOB_REF_YEAR = new Date().getFullYear();

    function getDobTimestamp(ind) {
      if (ind && ind.dob && ind.dob !== '11/11/1111') {
        const raw = toEnglishDigits(String(ind.dob)).trim();
        const dmy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:\s.*)?$/);
        const t = dmy
          ? Date.UTC(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]))
          : new Date(raw).getTime();
        if (!isNaN(t)) return t;
      }
      const a = Number(toEnglishDigits(String(ind?.age ?? '')).trim()) || 0;
      return Date.UTC(DOB_REF_YEAR - a, 0, 1);
    }

    function sortMembersByAgeDesc(list) {
      return [...list].sort((a, b) => {
        const ageA = getEffectiveAge(a);
        const ageB = getEffectiveAge(b);
        if (ageB !== ageA) return ageB - ageA;
        const tA = getDobTimestamp(a);
        const tB = getDobTimestamp(b);
        if (tA !== tB) return tA - tB;
        return (Number(a.relation) || 99) - (Number(b.relation) || 99);
      });
    }

    function formatDob(dobStr) {
      if (!dobStr || dobStr === '11/11/1111') return '—';
      return toEnglishDigits(String(dobStr).slice(0, 10));
    }

    function reconcileLegacyData() {
      // 1. فهرسة سريعة للأفراد برقم الهوية لضمان زمن تنفيذ لحظي
      const indByNid = new Map();
      (state.individuals || []).forEach(ind => {
        const nid = toEnglishDigits(String(ind.nationalId || '')).trim();
        if (nid) indByNid.set(nid, ind);
      });

      // 2. تحديث الحالة الاجتماعية للسيدات (أرامل ومطلقات) بدون فحص خطي متكرر
      (state.women || []).forEach(w => {
        const wNid = toEnglishDigits(String(w.nationalId || w.idNum || w.nid || '')).trim();
        if (!wNid) return;
        const ind = indByNid.get(wNid);
        if (ind) {
          const stNorm = normalizeArabic(w.status || w.marital || w.socialStatus || '');
          const targetMarital = stNorm.includes('مطلق') ? 4 : (stNorm.includes('ارمل') ? 3 : null);
          if (targetMarital) ind.marital = targetMarital;
          w.sourceIndId = ind.id;
        }
      });

      // 3. استبعاد الشهداء والمتوفين من قائمة الأحياء باستخدام Set فورية بدون تجميد
      const deceasedNids = new Set();
      const deceasedSrcIds = new Set();
      (state.deceased || []).forEach(m => {
        const st = (m.status || '').trim();
        if (st === 'متوفي' || st === 'شهيد') {
          const nid = toEnglishDigits(String(m.nationalId || '')).trim();
          if (nid) deceasedNids.add(nid);
          if (m.sourceIndId) deceasedSrcIds.add(String(m.sourceIndId));
        }
      });

      if (deceasedNids.size > 0 || deceasedSrcIds.size > 0) {
        state.individuals = (state.individuals || []).filter(i => {
          if (deceasedSrcIds.has(String(i.id))) return false;
          const iNid = toEnglishDigits(String(i.nationalId || '')).trim();
          if (iNid && deceasedNids.has(iNid)) return false;
          return true;
        });
      }

      // 4. ربط فوري لسجلات خارج البلاد
      (state.abroad || []).forEach(a => {
        if (!a.gender) a.gender = (Number(a.females) > 0 && (Number(a.males) || 0) === 0) ? 2 : 1;
        const abrNid = toEnglishDigits(String(a.nationalId || '')).trim();
        if (abrNid && indByNid.has(abrNid)) {
          const ind = indByNid.get(abrNid);
          ind.isAbroad = 1;
          ind.abroadCountry = (a.country || '').trim();
          a.sourceIndId = ind.id;
        } else {
          syncAbroadRecordToIndividual(a);
        }
      });

      // 5. ربط فوري لسجلات المصابين
      (state.injured || []).forEach(inj => {
        const rawNid = toEnglishDigits(inj.nationalId || inj.idNum || inj.nid || '').trim();
        if (rawNid && indByNid.has(rawNid)) {
          inj.sourceIndId = indByNid.get(rawNid).id;
        } else {
          syncInjuredToIndividual(inj);
        }
      });

      // 6. مزامنة الأيتام السريعة
      syncOrphansFromRecords(false);
    }

    function renderDashboard() {
      const fams = state.families;
      const inds = state.individuals;
      const localInds = inds.filter(i => Number(i.isAbroad) !== 1);
      const abroadCount = (state.abroad || []).length;

      document.getElementById('kpi-families').textContent = fams.length;
      document.getElementById('kpi-individuals').textContent = localInds.length;
      const abroadKpiEl = document.getElementById('kpi-abroad');
      if (abroadKpiEl) abroadKpiEl.textContent = abroadCount;

      let males = 0, females = 0;
      localInds.forEach(i => {
        if (Number(i.gender) === 1) males++;
        else if (Number(i.gender) === 2) females++;
      });
      document.getElementById('kpi-gender').textContent = males + ' / ' + females;

      const aidCount = fams.filter(f => Number(f.aid) === 1).length;
      document.getElementById('kpi-aid').textContent = aidCount;

      const diffCount = inds.filter(i => Number(i.hasDiff) === 1).length;
      document.getElementById('kpi-diff').textContent = diffCount;

      const enteredIncomes = fams
        .filter(f => f.income !== null && f.income !== undefined && f.income !== '' && !isNaN(Number(f.income)))
        .map(f => Number(f.income)).sort((a, b) => a - b);
      const avgIncome = enteredIncomes.length ? Math.round(enteredIncomes.reduce((a, b) => a + b, 0) / enteredIncomes.length) : 0;
      let medianIncome = 0;
      if (enteredIncomes.length) {
        const mid = Math.floor(enteredIncomes.length / 2);
        medianIncome = enteredIncomes.length % 2 !== 0 ? enteredIncomes[mid] : Math.round((enteredIncomes[mid - 1] + enteredIncomes[mid]) / 2);
      }
      document.getElementById('kpi-income').textContent = avgIncome.toLocaleString('en-US') + ' ₪';
      const medEl = document.getElementById('kpi-income-median');
      if (medEl) medEl.textContent = 'الوسيط: ' + medianIncome.toLocaleString('en-US') + ' ₪';

      const totalFams = fams.length;
      const pctStr = (n) => totalFams ? '(' + ((n / totalFams) * 100).toFixed(1) + '%)' : '(0%)';

      const avgSize = totalFams ? (localInds.length / totalFams).toFixed(2) : '0';
      document.getElementById('kpi-avg-size').textContent = avgSize;

      const workingCount = fams.filter(f => Number(f.work) === 1).length;
      const nonWorkingCount = totalFams - workingCount;
      document.getElementById('kpi-working').textContent = workingCount.toLocaleString('en-US');
      document.getElementById('kpi-working-pct').textContent = pctStr(workingCount);
      document.getElementById('kpi-nonworking-sub').textContent = 'غير العاملين: ' + nonWorkingCount.toLocaleString('en-US') + ' ' + pctStr(nonWorkingCount);

      const lowIncomeCount = fams.filter(f => f.income !== null && f.income !== undefined && f.income !== '' && Number(f.income) <= 1000).length;
      document.getElementById('kpi-low-income').textContent = lowIncomeCount.toLocaleString('en-US');
      document.getElementById('kpi-low-income-pct').textContent = pctStr(lowIncomeCount);

      const repairCount = fams.filter(f => Number(f.housingCondition) === 2 || Number(f.housingCondition) === 3).length;
      document.getElementById('kpi-repair').textContent = repairCount.toLocaleString('en-US');
      document.getElementById('kpi-repair-pct').textContent = pctStr(repairCount);

      const ownedCount = fams.filter(f => Number(f.tenure) === 1).length;
      const otherTenureCount = totalFams - ownedCount;
      document.getElementById('kpi-owned').textContent = ownedCount.toLocaleString('en-US');
      document.getElementById('kpi-owned-pct').textContent = pctStr(ownedCount);
      document.getElementById('kpi-owned-sub').textContent = 'مقابل ' + otherTenureCount.toLocaleString('en-US') + ' أسرة حيازات أخرى';

      const highEduCount = fams.filter(f => { const e = Number(f.eduStatus); return e >= 5 && e <= 8; }).length;
      document.getElementById('kpi-high-edu').textContent = highEduCount.toLocaleString('en-US');
      document.getElementById('kpi-high-edu-pct').textContent = pctStr(highEduCount);

      // تأجيل رسم المخططات البيانية (Lazy Rendering) بـ 200 مللي ثانية بعد تحميل النصوص والبطاقات
      if (dashboardChartsTimer) clearTimeout(dashboardChartsTimer);
      dashboardChartsTimer = setTimeout(() => {
        if (state.activeTab === 'dashboard') {
          renderDashboardCharts();
        }
      }, 200);
    }

    let dashboardChartsTimer = null;

    function renderDashboardCharts() {
      if (typeof Chart === 'undefined') return;
      if (state.activeTab !== 'dashboard') return;

      const fams = state.families;
      const inds = state.individuals;

      const makeVGrad = (id, topColor, bottomColor) => {
        const el = document.getElementById(id);
        if (!el || typeof el.getContext !== 'function') return topColor;
        const g = el.getContext('2d').createLinearGradient(0, 0, 0, 280);
        g.addColorStop(0, topColor); g.addColorStop(1, bottomColor);
        return g;
      };
      const makeHGrad = (id, startColor, endColor) => {
        const el = document.getElementById(id);
        if (!el || typeof el.getContext !== 'function') return startColor;
        const g = el.getContext('2d').createLinearGradient(0, 0, 360, 0);
        g.addColorStop(0, startColor); g.addColorStop(1, endColor);
        return g;
      };
      const modernScales = (horizontal = false) => ({
        x: { grid: { display: horizontal, color: 'rgba(148, 163, 184, 0.16)', tickLength: 0 }, border: { display: false }, ticks: { color: '#475569', font: { family: 'Cairo, Inter', size: 11 } } },
        y: { beginAtZero: true, grid: { display: !horizontal, color: 'rgba(148, 163, 184, 0.16)', tickLength: 0 }, border: { display: false }, ticks: { color: '#475569', font: { family: 'Cairo, Inter', size: 11 }, padding: 6 } }
      });

      const nbCounts = {};
      fams.forEach(f => { const nb = (f.neighborhood || 'غير محدد').trim(); nbCounts[nb] = (nbCounts[nb] || 0) + 1; });
      const topNb = Object.entries(nbCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);
      const bNb = document.getElementById('badge-chart-nb');
      if (bNb) bNb.textContent = topNb.length + ' أحياء';
      drawChart('chart-neighborhood', 'bar', {
        labels: topNb.map(x => x[0]),
        datasets: [{ label: 'عدد الأسر', data: topNb.map(x => x[1]), backgroundColor: makeVGrad('chart-neighborhood', 'rgba(2, 132, 199, 0.92)', 'rgba(56, 189, 248, 0.45)'), hoverBackgroundColor: '#0369a1', borderRadius: 8, borderSkipped: false, maxBarThickness: 32 }]
      }, { scales: modernScales(false), plugins: { legend: { display: false } } });

      const ageBuckets = { '0-5': 0, '6-17': 0, '18-30': 0, '31-59': 0, '60+': 0 };
      let ageCounted = 0;
      inds.forEach(i => {
        if (i.age === null || i.age === undefined || i.age === '' || isNaN(Number(i.age))) return;
        ageCounted++;
        const a = Number(i.age);
        if (a <= 5) ageBuckets['0-5']++;
        else if (a <= 17) ageBuckets['6-17']++;
        else if (a <= 30) ageBuckets['18-30']++;
        else if (a <= 59) ageBuckets['31-59']++;
        else ageBuckets['60+']++;
      });
      const bAges = document.getElementById('badge-chart-ages');
      if (bAges) bAges.textContent = ageCounted.toLocaleString('en-US') + ' فرد';
      drawChart('chart-ages', 'line', {
        labels: ['أطفال (0-5)', 'مدارس (6-17)', 'شباب (18-30)', 'بالغون (31-59)', 'كبار السن (60+)'],
        datasets: [{ label: 'عدد الأفراد', data: Object.values(ageBuckets), borderColor: '#0284c7', borderWidth: 3, fill: true, backgroundColor: makeVGrad('chart-ages', 'rgba(2, 132, 199, 0.28)', 'rgba(2, 132, 199, 0.02)'), tension: 0.42, pointRadius: 5, pointHoverRadius: 7, pointBackgroundColor: '#ffffff', pointBorderColor: '#0284c7', pointBorderWidth: 2.5 }]
      }, { scales: modernScales(false), plugins: { legend: { display: false } } });

      const hCond = { 'جيد': 0, 'متوسط': 0, 'سيء / متضرر': 0 };
      fams.forEach(f => { const label = MAP_HOUSING_COND[f.housingCondition] || 'متوسط'; hCond[label] = (hCond[label] || 0) + 1; });
      const bHous = document.getElementById('badge-chart-housing');
      if (bHous) bHous.textContent = fams.length.toLocaleString('en-US') + ' أسرة';
      const centerTotalPlugin = {
        id: 'centerTotal',
        beforeDraw(chart) {
          const { ctx, chartArea } = chart;
          if (!chartArea) return;
          const cx = (chartArea.left + chartArea.right) / 2;
          const cy = (chartArea.top + chartArea.bottom) / 2;
          ctx.save();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0f172a';
          ctx.font = '500 22px Inter, Cairo, sans-serif';
          ctx.fillText(fams.length.toLocaleString('en-US'), cx, cy - 8);
          ctx.fillStyle = '#64748b';
          ctx.font = '400 12px Cairo, sans-serif';
          ctx.fillText('إجمالي الأسر', cx, cy + 14);
          ctx.restore();
        }
      };
      drawChart('chart-housing', 'doughnut', {
        labels: Object.keys(hCond),
        datasets: [{ data: Object.values(hCond), backgroundColor: ['#10b981', '#f59e0b', '#f43f5e'], hoverOffset: 6, borderWidth: 0, borderRadius: 6, spacing: 3 }]
      }, { cutout: '72%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', padding: 16, color: '#334155', font: { family: 'Cairo, Inter', size: 12 } } } } }, [centerTotalPlugin]);

      const spCounts = {};
      inds.forEach(i => {
        if (i.specCode && i.specCode !== '0' && state.specs[String(i.specCode)]) {
          const name = state.specs[String(i.specCode)];
          spCounts[name] = (spCounts[name] || 0) + 1;
        }
      });
      const topSp = Object.entries(spCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const bSp = document.getElementById('badge-chart-specs');
      if (bSp) bSp.textContent = topSp.length + ' تخصصات';
      drawChart('chart-specs', 'bar', {
        labels: topSp.map(x => x[0]),
        datasets: [{ label: 'عدد الخريجين/الطلبة', data: topSp.map(x => x[1]), backgroundColor: makeHGrad('chart-specs', 'rgba(99, 102, 241, 0.88)', 'rgba(14, 165, 233, 0.88)'), hoverBackgroundColor: '#4f46e5', borderRadius: 8, borderSkipped: false, maxBarThickness: 22 }]
      }, { indexAxis: 'y', scales: modernScales(true), plugins: { legend: { display: false } } });
    }

    function drawChart(canvasId, type, data, extraOpts = {}, plugins = []) {
      if (typeof Chart === 'undefined') return;
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (state.charts[canvasId]) state.charts[canvasId].destroy();

      const isDark = document.documentElement.classList.contains('dark');
      const textColor = isDark ? '#d4d4d8' : '#334155';
      const gridColor = isDark ? 'rgba(66, 66, 71, 0.35)' : 'rgba(226, 232, 240, 0.8)';
      const tooltipBg = isDark ? 'rgba(42, 42, 45, 0.96)' : 'rgba(15, 23, 42, 0.92)';

      const baseOpts = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        animations: false,
        transitions: {
          active: { animation: { duration: 0 } },
          resize: { animation: { duration: 0 } }
        },
        interaction: { mode: 'index', intersect: false },
        scales: (type === 'bar' || type === 'line') ? {
          x: { ticks: { color: textColor, font: { family: 'Cairo, Inter', size: 11 } }, grid: { color: gridColor } },
          y: { ticks: { color: textColor, font: { family: 'Cairo, Inter', size: 11 } }, grid: { color: gridColor } }
        } : {},
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, font: { family: 'Cairo, Inter', size: 12 } } },
          tooltip: { rtl: true, backgroundColor: tooltipBg, titleColor: '#f4f4f5', bodyColor: '#f4f4f5', titleFont: { family: 'Cairo, Inter', size: 12 }, bodyFont: { family: 'Cairo, Inter', size: 12 }, padding: 10, cornerRadius: 10, displayColors: true }
        }
      };
      const mergedPlugins = Object.assign({}, baseOpts.plugins, extraOpts.plugins || {});
      const opts = Object.assign({}, baseOpts, extraOpts, { plugins: mergedPlugins });
      state.charts[canvasId] = new Chart(ctx, { type, data, options: opts, plugins });
    }

    function populateDropdowns() {
      const cSet = new Set(state.abroad.map(a => (a.country || '').trim()).filter(Boolean));
      const aCo = document.getElementById('a-country');
      if (aCo) {
        const curCo = aCo.value;
        aCo.innerHTML = '<option value="">كل الدول</option>' + Array.from(cSet).sort().map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
        aCo.value = curCo;
        syncComboboxDisplay(aCo);
        if (aCo.parentElement) upgradeSearchableComboboxes(aCo.parentElement);
      }
      const branchOpts = '<option value="">كل الفروع</option>' + Object.entries(state.branches || {})
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([k, v]) => `<option value="${escapeHtml(k)}">${escapeHtml(v)}</option>`).join('');
      const fB = document.getElementById('f-branch');
      if (fB) {
        const cur = fB.value;
        fB.innerHTML = branchOpts;
        fB.value = cur;
        syncComboboxDisplay(fB);
        if (fB.parentElement) upgradeSearchableComboboxes(fB.parentElement);
      }
      const iB = document.getElementById('i-branch');
      if (iB) {
        const cur = iB.value;
        iB.innerHTML = branchOpts;
        iB.value = cur;
        syncComboboxDisplay(iB);
        if (iB.parentElement) upgradeSearchableComboboxes(iB.parentElement);
      }
      const oB = document.getElementById('orp-branch');
      if (oB) {
        const cur = oB.value;
        oB.innerHTML = branchOpts;
        oB.value = cur;
        syncComboboxDisplay(oB);
        if (oB.parentElement) upgradeSearchableComboboxes(oB.parentElement);
      }
    }

        function syncViewButtonsUI() {
      const syncPair = (tableId, cardsId, viewState) => {
        const tableBtn = document.getElementById(tableId);
        const cardsBtn = document.getElementById(cardsId);
        if (tableBtn && cardsBtn) {
          const isCards = viewState === 'cards';
          cardsBtn.classList.toggle('view-active', isCards);
          cardsBtn.classList.toggle('bg-white', isCards);
          cardsBtn.classList.toggle('shadow-xs', isCards);
          cardsBtn.classList.toggle('text-sky-700', isCards);
          cardsBtn.classList.toggle('text-slate-600', !isCards);
          cardsBtn.setAttribute('aria-pressed', isCards ? 'true' : 'false');

          tableBtn.classList.toggle('view-active', !isCards);
          tableBtn.classList.toggle('bg-white', !isCards);
          tableBtn.classList.toggle('shadow-xs', !isCards);
          tableBtn.classList.toggle('text-sky-700', !isCards);
          tableBtn.classList.toggle('text-slate-600', isCards);
          tableBtn.setAttribute('aria-pressed', !isCards ? 'true' : 'false');
        }
      };
      syncPair('f-view-table', 'f-view-cards', state.fView);
      syncPair('i-view-table', 'i-view-cards', state.iView);
      syncPair('s-view-table', 's-view-cards', state.sView);
      syncPair('e-view-table', 'e-view-cards', state.eView);
      syncPair('w-view-table', 'w-view-cards', state.wView);
      syncPair('wom-view-table', 'wom-view-cards', state.womView);
      syncPair('h-view-table', 'h-view-cards', state.hView);
      syncPair('a-view-table', 'a-view-cards', state.aView);
      syncPair('dec-view-table', 'dec-view-cards', state.decView);
      syncPair('inj-view-table', 'inj-view-cards', state.injView);
      syncPair('pris-view-table', 'pris-view-cards', state.prisView);
      syncPair('orp-view-table', 'orp-view-cards', state.orpView);
    }

    function getFilteredFamilies() {
      const q = normalizeArabic(document.getElementById('f-search')?.value || '');
      const br = document.getElementById('f-branch')?.value || '';
      return (state.families || []).filter(f => {
        if (br && !matchesBranch(f.branch, br)) return false;
        if (q) {
          const hay = normalizeArabic(`${f.formNo} ${f.head} ${f.owner || ''} ${f.nationalId || ''} ${decodeBranch(f.branch)} ${f.dob || ''} ${f.mobile || ''} ${f.neighborhood || ''} ${f.address || ''}`);
          if (hay.includes(q)) return true;
          const hasMemberMatch = (state.individuals || []).some(i =>
            String(i.formNo) === String(f.formNo) &&
            normalizeArabic(`${i.fullName} ${i.nationalId || ''}`).includes(q)
          );
          if (!hasMemberMatch) return false;
        }
        return true;
      }).sort((a, b) => getFormSortNum(a.formNo) - getFormSortNum(b.formNo));
    }

    function getPageSize() {
      return Math.min(Math.max(10, Number(state.pageSize) || 20), 50);
    }

    function renderFamilies() {
      syncViewButtonsUI();
      const q = normalizeArabic(document.getElementById('f-search')?.value || '');
      const list = getFilteredFamilies();
      const countEl = document.getElementById('f-result-count');
      if (countEl) countEl.textContent = list.length;
      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.fPage > totalPages) state.fPage = totalPages;
      if (state.fPage < 1) state.fPage = 1;
      const start = (state.fPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('f-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد أسر مسجلة مطابقة لمعايير البحث</div>';
      } else if (state.fView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table>
          <thead><tr>
            <th>استمارة</th><th class="col-branch">الفرع</th><th class="col-name">اسم رب الأسرة</th><th>الحي</th><th>الجوال</th>
            <th>الأفراد</th><th>ذكور</th><th>إناث</th><th class="no-print text-center w-14">المزيد</th>
          </tr></thead>
          <tbody>${slice.map(f => {
            const gCounts = getFamilyGenderCounts(f);
            const isFamHeadAbroad = Number(f.isAbroad ?? f.headIsAbroad) === 1;
            const famAbroadCountry = (f.abroadCountry || f.headAbroadCountry || '').trim();
            const headAbroadBadge = isFamHeadAbroad
              ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-medium shrink-0">رب الأسرة خارج البلاد${famAbroadCountry ? ' - ' + escapeHtml(famAbroadCountry) : ''}</span>`
              : '';
            let matchedMemberNote = '';
            if (q) {
              const matchedMembers = (state.individuals || []).filter(i => String(i.formNo) === String(f.formNo) && normalizeArabic(i.fullName).includes(q));
              const otherMembers = matchedMembers.filter(i => normalizeArabic(i.fullName) !== normalizeArabic(f.head));
              const targets = otherMembers.length > 0 ? otherMembers : (!normalizeArabic(f.head).includes(q) ? matchedMembers : []);
              if (targets.length > 0) matchedMemberNote = targets.map(m => `${m.fullName}${m.relation !== undefined && MAP_REL[m.relation] ? ` (${MAP_REL[m.relation]})` : ''}`).join(' ، ');
            }
            return `<tr class="cursor-pointer" data-open-family="${f.id}">
              <td class="font-normal text-blue-700 num whitespace-nowrap">${escapeHtml(f.formNo)}</td>
              <td class="font-normal col-branch">${escapeHtml(decodeBranch(f.branch))}</td>
              <td class="font-normal text-slate-900 col-name">
                <div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(f.head)}</span>${headAbroadBadge}</div>
                ${matchedMemberNote ? `<div class="text-[11px] text-sky-700 font-normal mt-0.5"><span class="text-slate-400">مطابق للبحث:</span> ${escapeHtml(matchedMemberNote)}</div>` : ''}
              </td>
              <td class="font-normal whitespace-nowrap">${escapeHtml(f.neighborhood || '—')}</td>
              <td class="num font-normal text-slate-600 whitespace-nowrap">${escapeHtml(formatMobile(f.mobile))}</td>
              <td class="num font-normal whitespace-nowrap">${gCounts.total}</td>
              <td class="num font-normal whitespace-nowrap">${gCounts.males}</td>
              <td class="num font-normal whitespace-nowrap">${gCounts.females}</td>
              <td class="no-print text-center whitespace-nowrap">
                <button type="button" data-action-menu="family" data-id="${f.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button>
              </td>
            </tr>`;
          }).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map(f => {
          const gCounts = getFamilyGenderCounts(f);
          const isFamHeadAbroad = Number(f.isAbroad ?? f.headIsAbroad) === 1;
          const famAbroadCountry = (f.abroadCountry || f.headAbroadCountry || '').trim();
          const headAbroadBadge = isFamHeadAbroad
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-medium shrink-0">رب الأسرة خارج البلاد${famAbroadCountry ? ' - ' + escapeHtml(famAbroadCountry) : ''}</span>`
            : '';
          let matchedMemberNote = '';
          if (q) {
            const matchedMembers = (state.individuals || []).filter(i => String(i.formNo) === String(f.formNo) && normalizeArabic(i.fullName).includes(q));
            const otherMembers = matchedMembers.filter(i => normalizeArabic(i.fullName) !== normalizeArabic(f.head));
            const targets = otherMembers.length > 0 ? otherMembers : (!normalizeArabic(f.head).includes(q) ? matchedMembers : []);
            if (targets.length > 0) matchedMemberNote = targets.map(m => `${m.fullName}${m.relation !== undefined && MAP_REL[m.relation] ? ` (${MAP_REL[m.relation]})` : ''}`).join(' ، ');
          }
          return `
          <div class="compact-family-card select-none cursor-pointer" data-open-family="${f.id}">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${escapeHtml(f.formNo)}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(f.head)}"><span>${escapeHtml(f.head)}</span></h3>
                <span class="text-[12.5px] sm:text-[13px] text-slate-500 font-normal shrink-0 num">(${gCounts.total} فرد)</span>
                ${headAbroadBadge}
              </div>
              <button type="button" data-action-menu="family" data-id="${f.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex flex-wrap items-center justify-start gap-x-2 gap-y-0.5 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الفرع:</span><span class="text-slate-700 truncate">${escapeHtml(decodeBranch(f.branch))}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الحي:</span><span class="text-slate-700 truncate">${escapeHtml(f.neighborhood || '—')}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate num text-slate-600"><span class="text-slate-400 shrink-0">الجوال:</span><span class="truncate">${escapeHtml(formatMobile(f.mobile))}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-1 shrink-0 num text-slate-600"><span>ذكور: ${gCounts.males}</span><span>•</span><span>إناث: ${gCounts.females}</span></span>
            </div>
            ${matchedMemberNote ? `<div class="text-[12px] text-sky-700 font-normal pt-1 mt-1 border-t border-slate-100 flex items-center gap-1 truncate"><span class="text-slate-400 shrink-0">فرد مطابق للبحث:</span><span class="truncate font-medium">${escapeHtml(matchedMemberNote)}</span></div>` : ''}
          </div>`;
        }).join('')}</div>`;
      }
      renderPagination('f-pagination', state.fPage, totalPages, (p) => { state.fPage = p; renderFamilies(); });
    }

    function getFormSortNum(val) {
      const s = String(val ?? '').trim();
      if (!s || s === '—' || s === '-') return Number.MAX_SAFE_INTEGER;
      const n = Number(s);
      return (Number.isFinite(n) && n > 0) ? n : Number.MAX_SAFE_INTEGER;
    }

    function getFilteredIndividuals() {
      const q = normalizeArabic(document.getElementById('i-search')?.value || '');
      const br = document.getElementById('i-branch')?.value || '';
      const famMap = new Map((state.families || []).map(f => [String(f.formNo), f]));
      return (state.individuals || []).filter(i => {
        const indBranch = i.branch || (famMap.get(String(i.formNo))?.branch) || '';
        if (br && !matchesBranch(indBranch, br)) return false;
        if (q) {
          const parentFam = famMap.get(String(i.formNo));
          const indMobile = i.mobile || parentFam?.mobile || '';
          const hay = normalizeArabic(`${i.formNo} ${i.fullName} ${i.nationalId || ''} ${decodeBranch(indBranch)} ${i.dob || ''} ${indMobile}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      }).sort((a, b) => {
        const fa = getFormSortNum(a.formNo);
        const fb = getFormSortNum(b.formNo);
        if (fa !== fb) return fa - fb;
        const ageDiff = (Number(b.age) || 0) - (Number(a.age) || 0);
        if (ageDiff !== 0) return ageDiff;
        const da = String(a.dob || '9999-99-99'); const db = String(b.dob || '9999-99-99');
        if (da !== db) return da.localeCompare(db);
        return (Number(a.relation ?? 99) - Number(b.relation ?? 99));
      });
    }

    function renderIndividuals() {
      syncViewButtonsUI();
      const list = getFilteredIndividuals();
      const countEl = document.getElementById('i-result-count');
      if (countEl) countEl.textContent = list.length;
      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.iPage > totalPages) state.iPage = totalPages;
      if (state.iPage < 1) state.iPage = 1;
      const start = (state.iPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('i-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد أفراد مسجلون مطابقون لمعايير البحث</div>';
      } else if (state.iView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table class="table-dense">
          <thead><tr>
            <th class="text-center w-12 sm:w-14 whitespace-nowrap">الرقم</th>
            <th class="whitespace-nowrap">استمارة</th>
            <th class="col-branch">الفرع</th>
            <th class="col-name">الاسم رباعي</th>
            <th>رقم الهوية</th>
            <th>الجوال</th>
            <th>الجنس</th>
            <th>الحالة الاجتماعية</th>
            <th>تاريخ الميلاد</th>
            <th>العمر</th>
            <th class="no-print text-center w-14">المزيد</th>
          </tr></thead>
          <tbody>${slice.map((i, idx) => {
            const rowSeq = start + idx + 1;
            const pFam = state.families.find(f => String(f.formNo) === String(i.formNo));
            const indBranch = i.branch || pFam?.branch || '';
            const indMobile = i.mobile || pFam?.mobile || '—';
            const abroadBadge = Number(i.isAbroad) === 1
              ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-medium shrink-0">خارج البلاد${i.abroadCountry ? ': ' + escapeHtml(i.abroadCountry) : ''}</span>`
              : '';
            return `<tr>
            <td class="num font-semibold text-center text-slate-700 whitespace-nowrap">${rowSeq}</td>
            <td class="num font-normal text-blue-700 whitespace-nowrap">${escapeHtml(i.formNo)}</td>
            <td class="font-normal col-branch">${escapeHtml(decodeBranch(indBranch))}</td>
            <td class="font-normal text-slate-900 col-name"><div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(i.fullName)}</span>${abroadBadge}${getInjuredBadgeHtml(i)}</div></td>
            <td class="font-normal whitespace-nowrap">${formatSmartNationalId(i.nationalId, i.isAbroad)}</td>
            <td class="num font-normal text-slate-600 whitespace-nowrap">${escapeHtml(formatMobile(indMobile))}</td>
            <td class="font-normal whitespace-nowrap">${MAP_GENDER[i.gender] || '—'}</td>
            <td class="font-normal whitespace-nowrap">${escapeHtml(decodeMarital(i.marital))}</td>
            <td class="num font-normal text-slate-600 whitespace-nowrap">${escapeHtml(formatDob(i.dob))}</td>
            <td class="num font-normal whitespace-nowrap">${i.age ?? '—'}</td>
            <td class="no-print text-center whitespace-nowrap">
              <button type="button" data-action-menu="individual" data-id="${i.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button>
            </td>
          </tr>`;
          }).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map((i, idx) => {
          const rowSeq = start + idx + 1;
          const pFam = (state.families || []).find(f => String(f.formNo) === String(i.formNo));
          const indBranch = i.branch || pFam?.branch || '';
          const indMobile = i.mobile || pFam?.mobile || '—';
          const abroadBadge = Number(i.isAbroad) === 1
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-medium shrink-0">خارج البلاد${i.abroadCountry ? ': ' + escapeHtml(i.abroadCountry) : ''}</span>`
            : '';
          return `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
                <span class="num text-slate-600 font-semibold shrink-0 text-[13px]">#${rowSeq}</span>
                <span class="num text-sky-700 font-normal shrink-0 text-[12px] bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">استمارة: ${escapeHtml(i.formNo)}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(i.fullName)}">${escapeHtml(i.fullName)}</h3>
                <span class="text-[12.5px] sm:text-[13px] text-slate-500 font-normal shrink-0 num">(${(i.age !== null && i.age !== undefined && i.age !== '') ? `${i.age} سنة` : 'العمر غير محدد'})</span>
                ${abroadBadge}${getInjuredBadgeHtml(i)}
              </div>
              <button type="button" data-action-menu="individual" data-id="${i.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex flex-wrap items-center justify-start gap-x-2 gap-y-0.5 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الفرع:</span><span class="text-slate-700 truncate">${escapeHtml(decodeBranch(indBranch))}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الهوية:</span>${formatSmartNationalId(i.nationalId, i.isAbroad)}</span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الجنس:</span><span class="text-slate-700 truncate">${MAP_GENDER[i.gender] || '—'}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-700 truncate">${escapeHtml(decodeMarital(i.marital))}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate num text-slate-600"><span class="text-slate-400 shrink-0">جوال:</span><span class="truncate">${escapeHtml(formatMobile(indMobile))}</span></span>
            </div>
          </div>`;
        }).join('')}</div>`;
      }
      renderPagination('i-pagination', state.iPage, totalPages, (p) => { state.iPage = p; renderIndividuals(); });
    }

    function renderAbroad() {
      syncViewButtonsUI();
      const q = normalizeArabic(document.getElementById('a-search')?.value || '');
      const co = document.getElementById('a-country')?.value || '';
      const linkFilter = document.getElementById('a-link-filter')?.value || '';
      const allAbr = state.abroad || [];
      const linkedCnt = allAbr.filter(a => /^\d{9}$/.test((a.nationalId || '').trim())).length;
      const waitingCnt = allAbr.length - linkedCnt;

      const aSumEl = document.getElementById('a-summary');
      if (aSumEl) {
        aSumEl.innerHTML = `
          <div data-a-filter="" class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">الإجمالي</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${allAbr.length}</span></div>
          <div data-a-filter="linked" class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">مربوطون بالنظام</span><span class="text-base sm:text-lg font-normal text-emerald-700 num shrink-0">${linkedCnt}</span></div>
          <div data-a-filter="waiting" class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">بانتظار الهوية</span><span class="text-base sm:text-lg font-normal text-amber-700 num shrink-0">${waitingCnt}</span></div>`;
      }

      const list = allAbr.filter((a, idx) => {
        const recNum = a.recNo || (idx + 1);
        const hasValidId = /^\d{9}$/.test((a.nationalId || '').trim());
        if (linkFilter === 'linked' && !hasValidId) return false;
        if (linkFilter === 'waiting' && hasValidId) return false;
        if (q && !normalizeArabic(`${recNum} ${a.name} ${a.nationalId || ''} ${a.country} ${decodeBranch(a.branch)}`).includes(q)) return false;
        if (co && (a.country || '').trim() !== co) return false;
        return true;
      });
      const countEl = document.getElementById('a-result-count');
      if (countEl) countEl.textContent = list.length;
      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.aPage > totalPages) state.aPage = totalPages;
      if (state.aPage < 1) state.aPage = 1;
      const start = (state.aPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('a-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد سجلات مطابقة</div>';
      } else if (state.aView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table class="table-dense">
          <thead><tr>
            <th>الرقم</th><th class="col-branch">الفرع</th><th class="col-name">الاسم</th><th>رقم الهوية</th><th>الجنس</th><th>البلد</th>
            <th class="no-print text-center w-14">المزيد</th>
          </tr></thead>
          <tbody>${slice.map((a, idx) => {
            const isWait = !/^\d{9}$/.test((a.nationalId || '').trim());
            const waitBadge = isWait ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-normal shrink-0">بانتظار رقم الهوية (غير مربوط)</span>` : '';
            return `<tr>
            <td class="num font-normal text-blue-700 whitespace-nowrap">${escapeHtml(a.recNo || (start + idx + 1))}</td>
            <td class="font-normal col-branch">${escapeHtml(decodeBranch(a.branch))}</td>
            <td class="font-normal text-slate-900 col-name"><div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(a.name)}</span>${waitBadge}</div></td>
            <td class="font-normal whitespace-nowrap">${formatSmartNationalId(a.nationalId, 1)}</td>
            <td class="font-normal whitespace-nowrap">${MAP_GENDER[a.gender] || '—'}</td>
            <td class="font-normal whitespace-nowrap">${escapeHtml(a.country || '—')}</td>
            <td class="no-print text-center whitespace-nowrap"><button type="button" data-action-menu="abroad" data-id="${a.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
          </tr>`;
          }).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map((a, idx) => {
          const isWait = !/^\d{9}$/.test((a.nationalId || '').trim());
          const waitBadge = isWait ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-normal shrink-0">بانتظار رقم الهوية (غير مربوط)</span>` : '';
          return `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${escapeHtml(a.recNo || (start + idx + 1))}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(a.name)}">${escapeHtml(a.name)}</h3>
                <span class="text-[12.5px] sm:text-[13px] text-sky-700 font-normal shrink-0">(${escapeHtml(a.country)})</span>
                ${waitBadge}
              </div>
              <button type="button" data-action-menu="abroad" data-id="${a.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex flex-wrap items-center justify-start gap-x-2 gap-y-0.5 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الفرع:</span><span class="text-slate-700 truncate">${escapeHtml(decodeBranch(a.branch))}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الهوية:</span>${formatSmartNationalId(a.nationalId, 1)}</span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الجنس:</span><span class="text-slate-700">${MAP_GENDER[a.gender] || '—'}</span></span>
            </div>
          </div>`;
        }).join('')}</div>`;
      }
      renderPagination('a-pagination', state.aPage, totalPages, (p) => { state.aPage = p; renderAbroad(); });
    }

    function renderSpecial() {
      syncViewButtonsUI();
      const mode = document.getElementById('s-type')?.value || 'all';
      const q = normalizeArabic(document.getElementById('s-search')?.value || '');
      let rows = [];
      const headFormNosInInd = new Set((state.individuals || []).filter(i => Number(i.relation) === 0).map(i => String(i.formNo)));
      if (mode === 'all' || mode === 'families') {
        state.families.filter(f => Number(f.hasDiff) === 1 && !headFormNosInInd.has(String(f.formNo))).forEach(f => {
          const { diffType, diffDesc } = extractDiffFields(f);
          const hay = normalizeArabic(`${f.formNo} ${f.nationalId || ''} ${f.head} ${decodeBranch(f.branch)} ${diffType} ${diffDesc} ${f.mobile || ''}`);
          if (q && !hay.includes(q)) return;
          rows.push({ kind: 'رب أسرة', type: 'family', id: f.id, formNo: f.formNo, nid: f.nationalId, name: f.head, diffType, diffDesc, mobile: f.mobile });
        });
      }
      if (mode === 'all' || mode === 'individuals') {
        state.individuals.filter(i => Number(i.hasDiff) === 1).forEach(i => {
          const { diffType, diffDesc } = extractDiffFields(i);
          const hay = normalizeArabic(`${i.formNo} ${i.nationalId || ''} ${i.fullName} ${decodeBranch(i.branch)} ${diffType} ${diffDesc}`);
          if (q && !hay.includes(q)) return;
          rows.push({ kind: 'فرد', type: 'individual', id: i.id, formNo: i.formNo, nid: i.nationalId, name: i.fullName, diffType, diffDesc, mobile: '—' });
        });
      }
      const sFamCount = rows.filter(r => r.type === 'family').length;
      const sIndCount = rows.filter(r => r.type === 'individual').length;
      const countEl = document.getElementById('s-result-count');
      if (countEl) countEl.textContent = rows.length;
      const sSummaryEl = document.getElementById('s-summary');
      if (sSummaryEl) {
        sSummaryEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">إجمالي الحالات المطابقة</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${rows.length}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">أرباب الأسر</span><span class="text-base sm:text-lg font-normal text-amber-700 num shrink-0">${sFamCount}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">الأفراد</span><span class="text-base sm:text-lg font-normal text-rose-700 num shrink-0">${sIndCount}</span></div>`;
      }
      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
      if (state.sPage > totalPages) state.sPage = totalPages;
      if (state.sPage < 1) state.sPage = 1;
      const start = (state.sPage - 1) * pageSize;
      const slice = rows.slice(start, start + pageSize);
      const container = document.getElementById('s-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد حالات مسجلة</div>';
      } else if (state.sView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table>
          <thead><tr><th>استمارة</th><th class="col-name">الاسم</th><th>نوع الصعوبة</th><th>وصف الصعوبة</th><th class="no-print text-center w-14">المزيد</th></tr></thead>
          <tbody>${slice.map(r => `<tr>
            <td class="num font-normal text-blue-700 whitespace-nowrap">${escapeHtml(r.formNo)}</td>
            <td class="font-normal text-slate-900 col-name">${escapeHtml(r.name)}</td>
            <td class="font-normal text-slate-800 whitespace-nowrap">${escapeHtml(r.diffType)}</td>
            <td class="font-normal text-slate-600">${escapeHtml(r.diffDesc)}</td>
            <td class="no-print text-center whitespace-nowrap"><button type="button" data-action-menu="special" data-id="${r.id}" data-target-type="${r.type}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
          </tr>`).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map(r => `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${escapeHtml(r.formNo)}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</h3>
                <span class="text-[12.5px] sm:text-[13px] ${r.type === 'family' ? 'text-amber-700' : 'text-rose-700'} font-normal shrink-0">(${escapeHtml(r.kind)})</span>
              </div>
              <button type="button" data-action-menu="special" data-id="${r.id}" data-target-type="${r.type}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex items-center gap-2 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 shrink-0 text-slate-800"><span class="text-slate-400 shrink-0">نوع الصعوبة:</span><span>${escapeHtml(r.diffType)}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate flex-1 text-slate-600"><span class="text-slate-400 shrink-0">وصف الصعوبة:</span><span class="truncate">${escapeHtml(r.diffDesc)}</span></span>
            </div>
          </div>`).join('')}</div>`;
      }
      renderPagination('s-pagination', state.sPage, totalPages, (p) => { state.sPage = p; renderSpecial(); });
    }

    function renderEducation() {
      syncViewButtonsUI();
      const lvl = document.getElementById('e-level')?.value || '';
      const q = normalizeArabic(document.getElementById('e-search')?.value || '');
      let rows = [];
      const headFormNosInInd = new Set((state.individuals || []).filter(i => Number(i.relation) === 0).map(i => String(i.formNo)));
      state.families.forEach(f => {
        if (headFormNosInInd.has(String(f.formNo))) return;
        const headInd = state.individuals.find(i => String(i.formNo) === String(f.formNo) && (Number(i.relation) === 0 || (f.nationalId && i.nationalId === f.nationalId)));
        if (!f.specCode && headInd && headInd.specCode) f.specCode = headInd.specCode;
        if ((f.eduStatus === undefined || f.eduStatus === null || f.eduStatus === '') && headInd && headInd.eduLevel !== undefined) f.eduStatus = headInd.eduLevel;
        const eduCode = (f.eduStatus === '' || f.eduStatus === null || f.eduStatus === undefined) ? '' : String(f.eduStatus);
        if (lvl !== '' && eduCode !== lvl) return;
        const eduText = MAP_EDU_LEVEL[f.eduStatus] || '—';
        const specText = decodeSpec(f.specCode);
        const branchText = decodeBranch(f.branch);
        const hay = normalizeArabic(`${f.formNo} ${f.nationalId || ''} ${f.head} ${branchText} ${eduText} ${specText}`);
        if (q && !hay.includes(q)) return;
        rows.push({ kind: 'رب أسرة', type: 'family', id: f.id, formNo: f.formNo, nid: f.nationalId, name: f.head, age: calcAgeFromDob(f.dob) ?? '—', edu: eduText, spec: specText, eduText, specText });
      });
      state.individuals.forEach(i => {
        const eduCode = (i.eduLevel === '' || i.eduLevel === null || i.eduLevel === undefined) ? '' : String(i.eduLevel);
        if (lvl !== '' && eduCode !== lvl) return;
        const eduText = MAP_EDU_LEVEL[i.eduLevel] || '—';
        const specText = decodeSpec(i.specCode);
        const branchText = decodeBranch(i.branch);
        const hay = normalizeArabic(`${i.formNo} ${i.nationalId || ''} ${i.fullName} ${branchText} ${eduText} ${specText}`);
        if (q && !hay.includes(q)) return;
        rows.push({ kind: 'فرد', type: 'individual', id: i.id, formNo: i.formNo, nid: i.nationalId, name: i.fullName, age: i.age || '—', edu: eduText, spec: specText, eduText, specText });
      });
      const eFamCount = rows.filter(r => r.type === 'family').length;
      const eIndCount = rows.filter(r => r.type === 'individual').length;
      const countEl = document.getElementById('e-result-count');
      if (countEl) countEl.textContent = rows.length;
      const eSummaryEl = document.getElementById('e-summary');
      if (eSummaryEl) {
        eSummaryEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">إجمالي السجلات المطابقة</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${rows.length}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">أرباب الأسر</span><span class="text-base sm:text-lg font-normal text-amber-700 num shrink-0">${eFamCount}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">الأفراد</span><span class="text-base sm:text-lg font-normal text-sky-700 num shrink-0">${eIndCount}</span></div>`;
      }
      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
      if (state.ePage > totalPages) state.ePage = totalPages;
      if (state.ePage < 1) state.ePage = 1;
      const start = (state.ePage - 1) * pageSize;
      const slice = rows.slice(start, start + pageSize);
      const container = document.getElementById('e-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center py-8 text-slate-500">لا توجد سجلات مطابقة</div>';
      } else if (state.eView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table>
          <thead><tr><th>استمارة</th><th class="col-name">الاسم</th><th>المرحلة التعليمية</th><th>التخصص</th><th class="no-print text-center w-14">المزيد</th></tr></thead>
          <tbody>${slice.map(r => `<tr>
            <td class="num font-normal text-blue-700 whitespace-nowrap">${escapeHtml(r.formNo)}</td>
            <td class="font-normal text-slate-900 col-name">${escapeHtml(r.name)}</td>
            <td class="font-normal text-slate-700 whitespace-nowrap">${escapeHtml(r.eduText)}</td>
            <td class="font-normal text-slate-600 whitespace-nowrap">${escapeHtml(r.specText)}</td>
            <td class="no-print text-center whitespace-nowrap"><button type="button" data-action-menu="education" data-id="${r.id}" data-target-type="${r.type}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
          </tr>`).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map(r => `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${escapeHtml(r.formNo)}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</h3>
                <span class="text-[12.5px] sm:text-[13px] text-slate-600 font-normal shrink-0">(${escapeHtml(r.eduText || r.edu)})</span>
              </div>
              <button type="button" data-action-menu="education" data-id="${r.id}" data-target-type="${r.type}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex items-center justify-start gap-2 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 shrink-0 ${r.type === 'family' ? 'text-amber-700' : 'text-sky-700'}"><span>${escapeHtml(r.kind)}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 num shrink-0 text-slate-600"><span class="text-slate-400">العمر:</span><span>${escapeHtml(r.age)}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate text-slate-700"><span class="text-slate-400 shrink-0">التخصص:</span><span class="truncate">${escapeHtml(r.specText || r.spec || '—')}</span></span>
            </div>
          </div>`).join('')}</div>`;
      }
      renderPagination('e-pagination', state.ePage, totalPages, (p) => { state.ePage = p; renderEducation(); });
    }

    function renderHousing() {
      syncViewButtonsUI();
      const ten = '';
      const nat = '';
      const typ = document.getElementById('h-type')?.value || '';
      const q = normalizeArabic(document.getElementById('h-search')?.value || '');

      const baseList = state.families.filter(f => {
        if (ten && String(f.tenure || '') !== ten) return false;
        const hNat = f.housingNature ?? f.housingNat;
        if (nat && String(hNat ?? '') !== nat) return false;
        if (typ && String(f.housingType || '') !== typ) return false;
        if (q) {
          const hay = normalizeArabic(`${f.formNo} ${f.head} ${decodeBranch(f.branch)} ${f.address || ''} ${f.neighborhood || ''}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const goodCount = baseList.filter(f => String(f.housingCondition ?? f.housingCond) === '1').length;
      const medCount = baseList.filter(f => String(f.housingCondition ?? f.housingCond) === '2').length;
      const badCount = baseList.filter(f => String(f.housingCondition ?? f.housingCond) === '3').length;

      const countEl = document.getElementById('h-result-count');
      if (countEl) countEl.textContent = baseList.length;

      const sumEl = document.getElementById('h-summary');
      if (sumEl) {
        sumEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">إجمالي المساكن</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${baseList.length}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">جيد</span><span class="text-base sm:text-lg font-normal text-emerald-700 num shrink-0">${goodCount}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">متوسط</span><span class="text-base sm:text-lg font-normal text-amber-700 num shrink-0">${medCount}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">غير صالح / متضرر</span><span class="text-base sm:text-lg font-normal text-rose-700 num shrink-0">${badCount}</span></div>`;
      }

      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(baseList.length / pageSize));
      if (state.hPage > totalPages) state.hPage = totalPages;
      if (state.hPage < 1) state.hPage = 1;
      const start = (state.hPage - 1) * pageSize;
      const slice = baseList.slice(start, start + pageSize);
      const container = document.getElementById('h-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد سجلات مساكن مطابقة</div>';
      } else if (state.hView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table>
          <thead><tr><th>استمارة</th><th class="col-name">رب الأسرة</th><th>الحيازة</th><th>نوع المسكن</th><th>طبيعة المسكن</th><th>حالة المسكن</th><th class="no-print text-center w-14">المزيد</th></tr></thead>
          <tbody>${slice.map(f => `<tr>
            <td class="num font-normal text-blue-700 whitespace-nowrap">${escapeHtml(f.formNo)}</td>
            <td class="font-normal text-slate-900 col-name">${escapeHtml(f.head)}</td>
            <td class="font-normal text-slate-700 whitespace-nowrap">${MAP_TENURE[f.tenure] || '—'}</td>
            <td class="font-normal text-slate-700 whitespace-nowrap">${MAP_HOUSING_TYPE[f.housingType] || '—'}</td>
            <td class="font-normal text-slate-700 whitespace-nowrap">${MAP_HOUSING_NAT[f.housingNature ?? f.housingNat] || '—'}</td>
            <td class="font-normal text-slate-700 whitespace-nowrap">${MAP_HOUSING_COND[f.housingCondition ?? f.housingCond] || '—'}</td>
            <td class="no-print text-center whitespace-nowrap"><button type="button" data-action-menu="housing" data-id="${f.id}" data-target-type="family" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
          </tr>`).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map(f => `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${escapeHtml(f.formNo)}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(f.head)}">${escapeHtml(f.head)}</h3>
                <span class="text-[12.5px] sm:text-[13px] text-slate-600 font-normal shrink-0">(${MAP_HOUSING_COND[f.housingCondition ?? f.housingCond] || '—'})</span>
              </div>
              <button type="button" data-action-menu="housing" data-id="${f.id}" data-target-type="family" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex items-center gap-2 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 truncate shrink-0 max-w-[34%]"><span class="text-slate-400">الحيازة:</span><span class="text-slate-700 truncate">${MAP_TENURE[f.tenure] || '—'}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate shrink-0 max-w-[34%]"><span class="text-slate-400">النوع:</span><span class="text-slate-700 truncate">${MAP_HOUSING_TYPE[f.housingType] || '—'}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate flex-1 text-slate-700"><span class="text-slate-400 shrink-0">الطبيعة:</span><span class="truncate">${MAP_HOUSING_NAT[f.housingNature ?? f.housingNat] || '—'}</span></span>
            </div>
          </div>`).join('')}</div>`;
      }
      renderPagination('h-pagination', state.hPage, totalPages, (p) => { state.hPage = p; renderHousing(); });
    }

    function renderWomen() {
      syncViewButtonsUI();
      const q = normalizeArabic(document.getElementById('wom-search')?.value || '');
      const st = normalizeArabic(document.getElementById('wom-status')?.value || '');
      const baseList = (state.women || []).filter(w => {
        const wName = w.name || w.fullName || '';
        const wId = w.nationalId || w.idNum || w.nid || '';
        const wStatus = w.status || w.marital || w.socialStatus || 'ارملة';
        const wNotes = w.notes || w.desc || w.explanation || '';
        if (q && !normalizeArabic(`${wName} ${wId} ${wStatus} ${wNotes}`).includes(q)) return false;
        return true;
      });
      const list = st ? baseList.filter(w => { const s = normalizeArabic(w.status || w.marital || w.socialStatus || ''); return s.includes(st) || st.includes(s); }) : baseList;

      const countEl = document.getElementById('wom-result-count');
      if (countEl) countEl.textContent = list.length;

      const widCount = baseList.filter(w => normalizeArabic(w.status || w.marital || '').includes('ارمل')).length;
      const divCount = baseList.filter(w => normalizeArabic(w.status || w.marital || '').includes('مطلق')).length;
      const sumEl = document.getElementById('wom-summary');
      if (sumEl) {
        sumEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">إجمالي السيدات</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${baseList.length}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">الأرامل</span><span class="text-base sm:text-lg font-normal text-amber-700 num shrink-0">${widCount}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">المطلقات</span><span class="text-base sm:text-lg font-normal text-rose-700 num shrink-0">${divCount}</span></div>`;
      }

      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.womPage > totalPages) state.womPage = totalPages;
      if (state.womPage < 1) state.womPage = 1;
      const start = (state.womPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('wom-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد سجلات مطابقة</div>';
      } else if (state.womView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table>
          <thead><tr><th>الرقم</th><th class="col-name">الاسم</th><th>رقم الهوية</th><th>الحالة</th><th>شرح</th><th class="no-print text-center w-14">المزيد</th></tr></thead>
          <tbody>${slice.map((w, idx) => {
            const wName = w.name || w.fullName || '—';
            const wId = w.nationalId || w.idNum || w.nid || '—';
            const wStatus = w.status || w.marital || w.socialStatus || '—';
            const wNotes = w.notes || w.desc || w.explanation || '—';
            const isDiv = normalizeArabic(wStatus).includes('مطلق');
            return `<tr>
            <td class="num font-normal text-blue-700 whitespace-nowrap">${start + idx + 1}</td>
            <td class="font-normal text-slate-900 col-name"><div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(wName)}</span>${getWomanOrphansBadgeHtml(w, wName)}</div></td>
            <td class="num font-normal text-slate-700 whitespace-nowrap">${escapeHtml(wId)}</td>
            <td class="${isDiv ? 'text-rose-700' : 'text-amber-700'} font-normal whitespace-nowrap">${escapeHtml(wStatus)}</td>
            <td class="text-slate-600 font-normal">${escapeHtml(wNotes)}</td>
            <td class="no-print text-center whitespace-nowrap"><button type="button" data-action-menu="woman" data-id="${w.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
          </tr>`;
          }).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map((w, idx) => {
          const wName = w.name || w.fullName || '—';
          const wId = w.nationalId || w.idNum || w.nid || '—';
          const wStatus = w.status || w.marital || w.socialStatus || '—';
          const wNotes = w.notes || w.desc || w.explanation || '';
          const isDiv = normalizeArabic(wStatus).includes('مطلق');
          return `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${start + idx + 1}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(wName)}">${escapeHtml(wName)}</h3>
                <span class="text-[12.5px] sm:text-[13px] ${isDiv ? 'text-rose-700' : 'text-amber-700'} font-normal shrink-0">(${escapeHtml(wStatus)})</span>
                ${getWomanOrphansBadgeHtml(w, wName)}
              </div>
              <button type="button" data-action-menu="woman" data-id="${w.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex items-center justify-start gap-2 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 truncate shrink-0"><span class="text-slate-400">الهوية:</span><span class="num text-slate-700">${escapeHtml(wId)}</span></span>
              ${wNotes ? `<span class="text-slate-300 shrink-0">•</span><span class="inline-flex items-center gap-0.5 truncate flex-1 text-slate-600"><span class="text-slate-400 shrink-0">ملاحظات:</span><span class="truncate">${escapeHtml(wNotes)}</span></span>` : ''}
            </div>
          </div>`;
        }).join('')}</div>`;
      }
      renderPagination('wom-pagination', state.womPage, totalPages, (p) => { state.womPage = p; renderWomen(); });
    }

    function renderDeceased() {
      syncViewButtonsUI();
      const q = normalizeArabic(document.getElementById('dec-search')?.value || '');
      const st = normalizeArabic(document.getElementById('dec-status')?.value || '');
      const baseList = (state.deceased || []).filter(m => {
        const hay = normalizeArabic(`${m.recNo || m.id || ''} ${m.status || ''} ${m.name || ''} ${m.nationalId || ''} ${m.date || ''} ${m.place || ''} ${m.desc || ''}`);
        if (q && !hay.includes(q)) return false;
        return true;
      });
      const list = st ? baseList.filter(m => normalizeArabic(m.status || m.state || '').includes(st)) : baseList;
      const countEl = document.getElementById('dec-result-count');
      if (countEl) countEl.textContent = list.length;

      const martyrCount = baseList.filter(m => normalizeArabic(m.status || m.state || '').includes('شهيد')).length;
      const deadCount = baseList.filter(m => normalizeArabic(m.status || m.state || '').includes('متوفي')).length;
      const sumEl = document.getElementById('dec-summary');
      if (sumEl) {
        sumEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">الإجمالي</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${baseList.length}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">الشهداء</span><span class="text-base sm:text-lg font-normal text-rose-700 num shrink-0">${martyrCount}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">المتوفون</span><span class="text-base sm:text-lg font-normal text-slate-700 num shrink-0">${deadCount}</span></div>`;
      }

      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.decPage > totalPages) state.decPage = totalPages;
      if (state.decPage < 1) state.decPage = 1;
      const start = (state.decPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('dec-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد نتائج مطابقة</div>';
      } else if (state.decView === 'cards') {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map((m, idx) => {
          const rowSeq = start + idx + 1;
          m.recNo = rowSeq;
          const mStatus = (m.status || m.state || 'شهيد').trim();
          const mName = m.name || m.fullName || '—';
          const mNid = m.nationalId || m.idNum || m.nid || '—';
          const mDate = m.date || m.caseDate || '—';
          const mPlace = m.place || m.location || '—';
          const mDesc = m.desc || m.notes || m.details || '';
          const colCls = mStatus === 'شهيد' ? 'text-rose-700' : 'text-slate-700';
          return `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-rose-700 font-semibold shrink-0 text-[13px]">#${rowSeq}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate">${escapeHtml(mName)}</h3>
                <span class="text-[12.5px] ${colCls} font-normal shrink-0">(${escapeHtml(mStatus)})</span>
              </div>
              <button type="button" data-action-menu="deceased" data-id="${m.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex flex-wrap items-center justify-start gap-x-2 gap-y-0.5 text-[12.5px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100">
              <span><span class="text-slate-400">الهوية:</span> <span class="num text-slate-700">${escapeHtml(mNid)}</span></span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">التاريخ:</span> <span class="num text-slate-700">${escapeHtml(mDate)}</span></span>
              <span class="text-slate-300">•</span>
              <span class="truncate"><span class="text-slate-400">المكان:</span> ${escapeHtml(mPlace)}</span>
            </div>
            ${mDesc ? `<div class="text-[12px] text-slate-600 font-normal pt-1 mt-1 border-t border-slate-100 truncate"><span class="text-slate-400">الوصف:</span> ${escapeHtml(mDesc)}</div>` : ''}
          </div>`;
        }).join('')}</div>`;
      } else {
        container.innerHTML = `<div class="dec-table-wrap w-full overflow-x-hidden rounded-xl border border-slate-200/80 bg-white">
          <table class="dec-table w-full text-right border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr class="bg-slate-50/90 text-slate-600 font-medium border-b border-slate-200 select-none">
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-12 sm:w-14">الرقم</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-16">الحالة</th>
                <th class="py-2.5 px-2.5 text-right font-semibold text-slate-700 whitespace-nowrap">الاسم رباعي</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-24 sm:w-28">رقم الهوية</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-24">تاريخ الحالة</th>
                <th class="py-2.5 px-2 text-right font-semibold text-slate-700 whitespace-nowrap max-w-[120px] sm:max-w-[160px]">مكان الحالة</th>
                <th class="py-2.5 px-2 text-right font-semibold text-slate-700 whitespace-nowrap max-w-[150px] sm:max-w-[220px]">وصف ما حدث</th>
                <th class="sticky left-0 z-20 bg-slate-50 py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-16 sm:w-20 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)] border-r border-slate-200 no-print">المزيد</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">${slice.map((m, idx) => {
              const rowSeq = start + idx + 1;
              m.recNo = rowSeq;
              const mStatus = (m.status || m.state || 'شهيد').trim();
              const colCls = mStatus === 'شهيد' ? 'text-rose-700 font-medium' : 'text-slate-700 font-normal';
              const mName = m.name || m.fullName || '—';
              const mNid = m.nationalId || '—';
              const mDate = m.date || '—';
              const mPlace = m.place || '—';
              const mDesc = (m.desc || m.notes || m.details || '').trim();
              const truncatedDesc = mDesc ? (mDesc.length > 30 ? mDesc.slice(0, 30).trim() + '...' : mDesc) : '—';
              const truncatedPlace = mPlace ? (mPlace.length > 20 ? mPlace.slice(0, 20).trim() + '...' : mPlace) : '—';
              return `<tr class="hover:bg-slate-50/80 transition-colors">
                <td class="py-2 px-2 num font-semibold text-center text-rose-700 whitespace-nowrap">${rowSeq}</td>
                <td class="py-2 px-2 ${colCls} text-center whitespace-nowrap">${escapeHtml(mStatus)}</td>
                <td class="py-2 px-2.5 font-medium text-slate-900 whitespace-nowrap" title="${escapeHtml(mName)}">${escapeHtml(mName)}</td>
                <td class="py-2 px-2 num text-center text-slate-700 whitespace-nowrap font-normal">${escapeHtml(mNid)}</td>
                <td class="py-2 px-2 num text-center text-slate-600 whitespace-nowrap font-normal">${escapeHtml(mDate)}</td>
                <td class="py-2 px-2 text-slate-700 max-w-[120px] sm:max-w-[160px] whitespace-nowrap truncate font-normal" title="${escapeHtml(mPlace)}">${escapeHtml(truncatedPlace)}</td>
                <td class="py-2 px-2 text-slate-600 max-w-[150px] sm:max-w-[220px] whitespace-nowrap truncate font-normal cursor-pointer group" onclick="openEntityForm('deceased', (state.deceased || []).find(x => String(x.id) === '${m.id}'))" title="انقر لعرض كامل التفاصيل: ${escapeHtml(mDesc || 'لا توجد تفاصيل إضافية')}">
                  <span class="group-hover:text-rose-700 group-hover:underline transition-colors block truncate" title="${escapeHtml(mDesc || '—')}">${escapeHtml(truncatedDesc)}</span>
                </td>
                <td class="sticky left-0 z-10 bg-white group-hover:bg-slate-50 py-2 px-2 text-center no-print whitespace-nowrap shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)] border-r border-slate-100 w-16 sm:w-20">
                  <button type="button" data-action-menu="deceased" data-id="${m.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button>
                </td>
              </tr>`;
            }).join('')}</tbody>
          </table>
        </div>`;
      }
      renderPagination('dec-pagination', state.decPage, totalPages, (p) => { state.decPage = p; renderDeceased(); });
    }

    function renderInjured() {
      syncViewButtonsUI();
      if (typeof resequenceInjured === 'function') resequenceInjured();
      const q = normalizeArabic(document.getElementById('inj-search')?.value || '');
      const st = normalizeArabic(document.getElementById('inj-status')?.value || '');
      const baseList = (state.injured || []).filter(m => {
        const stVal = normalizeArabic(m.status || m.state || '');
        if (!stVal.includes('مصاب') && !stVal.includes('مريض')) return false;
        const hay = normalizeArabic(`${m.recNo || m.id || ''} ${m.status || ''} ${m.name || ''} ${m.nationalId || ''} ${m.date || ''} ${m.place || ''} ${m.desc || ''} ${m.isHealed ? 'تم الشفاء شفاء معافى' : ''}`);
        if (q && !hay.includes(q)) return false;
        return true;
      });
      baseList.sort((a, b) => (Number(a.recNo) || 0) - (Number(b.recNo) || 0));
      const list = st ? baseList.filter(m => normalizeArabic(m.status || m.state || '').includes(st)) : baseList;

      // Active cases exclude those marked as healed
      const activeBaseList = baseList.filter(m => !m.isHealed);
      const activeInjCount = activeBaseList.filter(m => normalizeArabic(m.status || m.state || '').includes('مصاب')).length;
      const activeSickCount = activeBaseList.filter(m => normalizeArabic(m.status || m.state || '').includes('مريض')).length;

      const countEl = document.getElementById('inj-result-count');
      if (countEl) countEl.textContent = activeBaseList.length;

      const sumEl = document.getElementById('inj-summary');
      if (sumEl) {
        sumEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none">
            <span class="text-xs text-slate-600 font-normal truncate">الحالات النشطة</span>
            <span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${activeBaseList.length}</span>
          </div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none">
            <span class="text-xs text-slate-600 font-normal truncate">المصابون (نشط)</span>
            <span class="text-base sm:text-lg font-normal text-amber-700 num shrink-0">${activeInjCount}</span>
          </div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none">
            <span class="text-xs text-slate-600 font-normal truncate">المرضى (نشط)</span>
            <span class="text-base sm:text-lg font-normal text-sky-700 num shrink-0">${activeSickCount}</span>
          </div>`;
      }

      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.injPage > totalPages) state.injPage = totalPages;
      if (state.injPage < 1) state.injPage = 1;
      const start = (state.injPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('inj-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد نتائج مطابقة</div>';
      } else if (state.injView === 'cards') {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map((m, idx) => {
          const rowSeq = start + idx + 1;
          m.recNo = rowSeq;
          const mStatus = (m.status || m.state || 'مصاب').trim();
          const mName = m.name || m.fullName || '—';
          const mNid = m.nationalId || m.idNum || m.nid || '—';
          const mDate = m.date || m.caseDate || '—';
          const mPlace = m.place || m.location || '—';
          const mDesc = m.desc || m.notes || m.details || '';
          const colCls = mStatus === 'مصاب' ? 'text-amber-700' : 'text-sky-700';
          return `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-sky-700 font-semibold shrink-0 text-[13px]">#${rowSeq}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate">${escapeHtml(mName)}</h3>
                <span class="text-[12.5px] ${colCls} font-normal shrink-0">(${escapeHtml(mStatus)})</span>
                ${m.isHealed ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold shrink-0">تم الشفاء</span>' : ''}
                ${!(mNid && mNid !== '—' && validateNationalId(mNid, false).ok && toEnglishDigits(mNid).trim().length === 9) ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-normal shrink-0">بانتظار رقم الهوية (غير مربوط)</span>' : ''}
              </div>
              <button type="button" data-action-menu="injured" data-id="${m.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex flex-wrap items-center justify-start gap-x-2 gap-y-0.5 text-[12.5px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100">
              <span><span class="text-slate-400">الهوية:</span> <span class="num text-slate-700">${escapeHtml(mNid)}</span></span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">تاريخ الإصابة:</span> <span class="num text-slate-700">${escapeHtml(mDate)}</span></span>
              <span class="text-slate-300">•</span>
              <span class="truncate"><span class="text-slate-400">مكان الإصابة:</span> ${escapeHtml(mPlace)}</span>
            </div>
            ${mDesc ? `<div class="text-[12px] text-slate-600 font-normal pt-1 mt-1 border-t border-slate-100 truncate"><span class="text-slate-400">وصف الإصابة / المرض:</span> ${escapeHtml(mDesc)}</div>` : ''}
          </div>`;
        }).join('')}</div>`;
      } else {
        container.innerHTML = `<div class="inj-table-wrap w-full overflow-x-hidden rounded-xl border border-slate-200/80 bg-white">
          <table class="inj-table w-full text-right border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr class="bg-slate-50/90 text-slate-600 font-medium border-b border-slate-200 select-none">
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-12 sm:w-14">الرقم</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-16">الحالة</th>
                <th class="py-2.5 px-2.5 text-right font-semibold text-slate-700 whitespace-nowrap">الاسم رباعي</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-24 sm:w-28">رقم الهوية</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-24">تاريخ الإصابة</th>
                <th class="py-2.5 px-2 text-right font-semibold text-slate-700 whitespace-nowrap max-w-[120px] sm:max-w-[150px]">مكان الإصابة</th>
                <th class="py-2.5 px-2 text-right font-semibold text-slate-700 whitespace-nowrap max-w-[150px] sm:max-w-[200px]">وصف الإصابة / المرض</th>
                <th class="sticky left-0 z-20 bg-slate-50 py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap w-16 sm:w-20 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)] border-r border-slate-200 no-print">الإجراءات</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">${slice.map((m, idx) => {
              const rowSeq = start + idx + 1;
              m.recNo = rowSeq;
              const mStatus = (m.status || m.state || 'مصاب').trim();
              const colCls = mStatus === 'مصاب' ? 'text-amber-700' : 'text-sky-700';
              const mName = m.name || m.fullName || '—';
              const mNid = m.nationalId || '—';
              const mDate = m.date || '—';
              const mPlace = m.place || '—';
              const mDesc = (m.desc || m.notes || m.details || '').trim();
              const truncatedDesc = mDesc ? (mDesc.length > 30 ? mDesc.slice(0, 30).trim() + '...' : mDesc) : '—';
              const truncatedPlace = mPlace ? (mPlace.length > 20 ? mPlace.slice(0, 20).trim() + '...' : mPlace) : '—';
              const hasNidValid = m.nationalId && validateNationalId(m.nationalId, false).ok && toEnglishDigits(m.nationalId).trim().length === 9;
              return `<tr class="hover:bg-slate-50/80 transition-colors">
                <td class="py-2 px-2 num font-semibold text-center text-blue-700 whitespace-nowrap">${rowSeq}</td>
                <td class="py-2 px-2 font-normal ${colCls} text-center whitespace-nowrap">${escapeHtml(mStatus)}</td>
                <td class="py-2 px-2.5 font-medium text-slate-900 whitespace-nowrap" title="${escapeHtml(mName)}">
                  <div class="flex items-center gap-1.5 whitespace-nowrap">
                    <span>${escapeHtml(mName)}</span>
                    ${m.isHealed ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold shrink-0">تم الشفاء</span>' : ''}
                    ${!hasNidValid ? '<span class="inline-flex items-center px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] shrink-0 font-normal">غير مربوط</span>' : ''}
                  </div>
                </td>
                <td class="py-2 px-2 num text-center text-slate-700 whitespace-nowrap font-normal">${escapeHtml(mNid)}</td>
                <td class="py-2 px-2 num text-center text-slate-600 whitespace-nowrap font-normal">${escapeHtml(mDate)}</td>
                <td class="py-2 px-2 text-slate-700 max-w-[120px] sm:max-w-[150px] whitespace-nowrap truncate font-normal" title="${escapeHtml(mPlace)}">${escapeHtml(truncatedPlace)}</td>
                <td class="py-2 px-2 text-slate-600 max-w-[150px] sm:max-w-[200px] whitespace-nowrap truncate font-normal cursor-pointer group" onclick="openEntityForm('injured', (state.injured || []).find(x => String(x.id) === '${m.id}'))" title="انقر لعرض كامل التفاصيل: ${escapeHtml(mDesc || 'لا توجد تفاصيل إضافية')}">
                  <span class="group-hover:text-amber-700 group-hover:underline transition-colors block truncate" title="${escapeHtml(mDesc || '—')}">${escapeHtml(truncatedDesc)}</span>
                </td>
                <td class="sticky left-0 z-10 bg-white group-hover:bg-slate-50 py-2 px-2 text-center no-print whitespace-nowrap shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)] border-r border-slate-100 w-16 sm:w-20">
                  <button type="button" data-action-menu="injured" data-id="${m.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button>
                </td>
              </tr>`;
            }).join('')}</tbody>
          </table>
        </div>`;
      }
      renderPagination('inj-pagination', state.injPage, totalPages, (p) => { state.injPage = p; renderInjured(); });
    }

        
    function resequenceInjured() {
      const injuredList = (state.injured || []).filter(m => {
        const stVal = typeof normalizeArabic === 'function' ? normalizeArabic(m.status || m.state || '') : String(m.status || m.state || '');
        return !stVal.includes('اسير');
      });
      injuredList.sort((a, b) => {
        const da = String(a.date || '').trim();
        const db = String(b.date || '').trim();
        if (da && db && da !== db) return da.localeCompare(db);
        const ra = Number(a.recNo) || 0;
        const rb = Number(b.recNo) || 0;
        if (ra && rb && ra !== rb) return ra - rb;
        return (Number(a.id) || 0) - (Number(b.id) || 0);
      });
      injuredList.forEach((m, idx) => {
        m.recNo = idx + 1;
      });
    }

    function resequencePrisoners() {
      const prisoners = (state.injured || []).filter(m => normalizeArabic(m.status || m.state || '').includes('اسير'));
      prisoners.sort((a, b) => {
        const da = String(a.date || '').trim();
        const db = String(b.date || '').trim();
        if (da && db && da !== db) return da.localeCompare(db);
        const ra = Number(a.recNo) || 0;
        const rb = Number(b.recNo) || 0;
        if (ra && rb && ra !== rb) return ra - rb;
        return (Number(a.id) || 0) - (Number(b.id) || 0);
      });
      prisoners.forEach((m, idx) => {
        m.recNo = idx + 1;
      });
    }

    function renderPrisoners() {
      syncViewButtonsUI();
      resequencePrisoners();
      const q = normalizeArabic(document.getElementById('pris-search')?.value || '');
      const list = (state.injured || []).filter(m => {
        const stVal = normalizeArabic(m.status || m.state || '');
        if (!stVal.includes('اسير')) return false;
        const hay = normalizeArabic(`${m.recNo || m.id || ''} ${m.name || ''} ${m.nationalId || ''} ${m.date || ''} ${m.place || ''} ${m.desc || ''} ${m.isFreed ? 'محرر تحرر مفرج عنه' : ''}`);
        if (q && !hay.includes(q)) return false;
        return true;
      });

      // Sort records sequentially
      list.sort((a, b) => {
        const ra = Number(a.recNo) || 0;
        const rb = Number(b.recNo) || 0;
        if (ra && rb && ra !== rb) return ra - rb;
        const da = String(a.date || '').trim();
        const db = String(b.date || '').trim();
        if (da && db && da !== db) return da.localeCompare(db);
        return (Number(a.id) || 0) - (Number(b.id) || 0);
      });

      const activePrisoners = list.filter(m => !m.isFreed);
      const freedPrisoners = list.filter(m => m.isFreed);

      const countEl = document.getElementById('pris-result-count');
      if (countEl) countEl.textContent = activePrisoners.length;

      const sumEl = document.getElementById('pris-summary');
      if (sumEl) {
        sumEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none">
            <span class="text-xs text-slate-600 font-normal truncate">الأسرى في السجون (نشط)</span>
            <span class="text-base sm:text-lg font-normal text-purple-700 num shrink-0">${activePrisoners.length}</span>
          </div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none">
            <span class="text-xs text-slate-600 font-normal truncate">المحررون</span>
            <span class="text-base sm:text-lg font-normal text-emerald-700 num shrink-0">${freedPrisoners.length}</span>
          </div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none">
            <span class="text-xs text-slate-600 font-normal truncate">إجمالي السجلات</span>
            <span class="text-base sm:text-lg font-normal text-slate-700 num shrink-0">${list.length}</span>
          </div>`;
      }

      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.prisPage > totalPages) state.prisPage = totalPages;
      if (state.prisPage < 1) state.prisPage = 1;
      const start = (state.prisPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('pris-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد نتائج مطابقة</div>';
      } else if (state.prisView === 'cards') {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map((m, idx) => {
          const rowSeq = start + idx + 1;
          m.recNo = rowSeq;
          const mName = m.name || m.fullName || '—';
          const mNid = m.nationalId || m.idNum || m.nid || '—';
          const mDate = m.date || m.caseDate || '—';
          const mPlace = m.place || m.location || '—';
          const mDesc = (m.desc || m.notes || m.details || '').trim();
          return `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-purple-700 font-semibold shrink-0 text-[13px]">#${rowSeq}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate">${escapeHtml(mName)}</h3>
                <span class="text-[12.5px] text-purple-700 font-normal shrink-0">(أسير)</span>
                ${m.isFreed ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold shrink-0">محرر</span>' : ''}
                ${!(mNid && mNid !== '—' && validateNationalId(mNid, false).ok && toEnglishDigits(mNid).trim().length === 9) ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-normal shrink-0">بانتظار رقم الهوية (غير مربوط)</span>' : ''}
              </div>
              <button type="button" data-action-menu="injured" data-id="${m.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex flex-wrap items-center justify-start gap-x-2 gap-y-0.5 text-[12.5px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100">
              <span><span class="text-slate-400">الهوية:</span> <span class="num text-slate-700">${escapeHtml(mNid)}</span></span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">تاريخ الاعتقال:</span> <span class="num text-slate-700">${escapeHtml(mDate)}</span></span>
              <span class="text-slate-300">•</span>
              <span class="truncate"><span class="text-slate-400">مكان الاعتقال / السجن:</span> ${escapeHtml(mPlace)}</span>
            </div>
            ${mDesc ? `<div class="text-[12px] text-slate-600 font-normal pt-1 mt-1 border-t border-slate-100 truncate"><span class="text-slate-400">تفاصيل وظروف الاعتقال:</span> ${escapeHtml(mDesc)}</div>` : ''}
          </div>`;
        }).join('')}</div>`;
      } else {
        container.innerHTML = `
        <div class="pris-table-wrap w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white">
          <table class="pris-table w-full table-fixed text-right border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr class="bg-slate-50/90 text-slate-600 font-medium border-b border-slate-200 select-none">
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 w-12 sm:w-14 shrink-0">الرقم</th>
                <th class="py-2.5 px-2 text-right font-semibold text-slate-700 w-[24%] sm:w-[22%] truncate">الاسم رباعي</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 w-[14%] sm:w-[13%] whitespace-nowrap">رقم الهوية</th>
                <th class="py-2.5 px-2 text-center font-semibold text-slate-700 w-[13%] sm:w-[12%] whitespace-nowrap">تاريخ الاعتقال</th>
                <th class="py-2.5 px-2 text-right font-semibold text-slate-700 w-[17%] sm:w-[16%] truncate">مكان الاعتقال / السجن</th>
                <th class="py-2.5 px-2 text-right font-semibold text-slate-700 w-[24%] sm:w-[29%] truncate">تفاصيل وظروف الاعتقال</th>
                <th class="py-2.5 px-1.5 text-center font-semibold text-slate-700 w-10 sm:w-12 no-print shrink-0">الإجراءات</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">${slice.map((m, idx) => {
              const rowSeq = start + idx + 1;
              m.recNo = rowSeq;
              const mName = m.name || m.fullName || '—';
              const mNid = m.nationalId || '—';
              const mDate = m.date || '—';
              const mPlace = m.place || '—';
              const mDesc = (m.desc || m.notes || m.details || '').trim();
              const truncatedDesc = mDesc ? (mDesc.length > 32 ? mDesc.slice(0, 32).trim() + '...' : mDesc) : '—';
              const hasNidValid = m.nationalId && validateNationalId(m.nationalId, false).ok && toEnglishDigits(m.nationalId).trim().length === 9;
              return `<tr class="hover:bg-slate-50/80 transition-colors">
              <td class="py-2 px-2 num font-semibold text-center text-blue-700 whitespace-nowrap">${rowSeq}</td>
              <td class="py-2 px-2 font-medium text-slate-900 truncate" title="${escapeHtml(mName)}">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="truncate block">${escapeHtml(mName)}</span>
                  ${m.isFreed ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold shrink-0">محرر</span>' : ''}
                  ${!hasNidValid ? '<span class="inline-flex items-center px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] shrink-0" title="غير مربوط برقم هوية رسمي">غير مربوط</span>' : ''}
                </div>
              </td>
              <td class="py-2 px-2 num text-center text-slate-700 whitespace-nowrap font-normal">${escapeHtml(mNid)}</td>
              <td class="py-2 px-2 num text-center text-slate-600 whitespace-nowrap font-normal">${escapeHtml(mDate)}</td>
              <td class="py-2 px-2 text-slate-700 truncate font-normal" title="${escapeHtml(mPlace)}">${escapeHtml(mPlace)}</td>
              <td class="py-2 px-2 text-slate-600 truncate font-normal cursor-pointer group" onclick="openEntityForm('prisoner', (state.injured || []).find(x => String(x.id) === '${m.id}'))" title="انقر لعرض كامل التفاصيل: ${escapeHtml(mDesc || 'لا توجد تفاصيل إضافية')}">
                <span class="group-hover:text-purple-700 group-hover:underline transition-colors block truncate" title="${escapeHtml(mDesc || '—')}">${escapeHtml(truncatedDesc)}</span>
              </td>
              <td class="py-2 px-1 text-center no-print whitespace-nowrap"><button type="button" data-action-menu="injured" data-id="${m.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
            </tr>`;
            }).join('')}</tbody>
          </table>
        </div>`;
      }
      renderPagination('pris-pagination', state.prisPage, totalPages, (p) => { state.prisPage = p; renderPrisoners(); });
    }

    function getOrphanLiveAge(o) {
      if (o && o.dob) {
        const calc = calcAgeFromDob(toEnglishDigits(o.dob));
        if (calc !== null && calc !== undefined) return calc;
      }
      if (o && o.age !== undefined && o.age !== null && o.age !== '') {
        const n = Number(toEnglishDigits(o.age).trim());
        if (Number.isFinite(n)) return n;
      }
      return null;
    }

    function getNameTokens(name) {
      return normalizeCompoundName(name || '').split(/\s+/).filter(Boolean);
    }

    function matchNamesFirst3Tokens(nameA, nameB) {
      const a = normalizeCompoundName(nameA);
      const b = normalizeCompoundName(nameB);
      if (!a || !b) return false;
      if (a === b) return true;
      const tokA = a.split(/\s+/).filter(Boolean);
      const tokB = b.split(/\s+/).filter(Boolean);
      if (tokA.length >= 3 && tokB.length >= 3) {
        return tokA[0] === tokB[0] && tokA[1] === tokB[1] && tokA[2] === tokB[2];
      }
      return false;
    }

    function getRelationRole(val) {
      const eng = toEnglishDigits(String(val ?? '')).trim();
      const num = /^\d+$/.test(eng) ? Number(eng) : NaN;
      const norm = normalizeArabic(eng);
      const isHead = num === 0 || norm.includes('رب الاسر');
      const isDaughterInLaw = num === 7 || num === 9 || norm.includes('زوجه ابن') || norm === 'كنه' || norm.includes('كنه');
      const isSpouse = !isDaughterInLaw && (num === 1 || norm === 'زوج' || norm === 'زوجه' || norm === 'زوج/زوجه');
      const isChild = !isDaughterInLaw && (num === 2 || norm === 'ابن' || norm === 'ابنه' || norm === 'ابن/ابنه');
      const isGrandchild = num === 6 || num === 10 || norm.includes('حفيد');
      return { num, isHead, isSpouse, isDaughterInLaw, isChild, isGrandchild };
    }

    function matchDeceasedToChild(dec, ind) {
      if (!dec || !ind) return false;
      const indNid = toEnglishDigits(ind.nationalId || '').trim();
      const decNid = toEnglishDigits(dec.nationalId || '').trim();
      if (indNid && decNid && indNid === decNid) return false;
      const decTokens = getNameTokens(dec.name || dec.fullName || '');
      const indTokens = getNameTokens(ind.fullName || ind.name || '');
      if (decTokens.length < 2 || indTokens.length < 3) return false;
      if (decTokens.join(' ') === indTokens.join(' ')) return false;
      // Match father's first + grandfather's name against child's 2nd & 3rd tokens (handling grandfather as head of family)
      if (decTokens[0] !== indTokens[1] || decTokens[1] !== indTokens[2]) return false;
      if (decTokens.length >= 3 && indTokens.length >= 4) {
        if (decTokens[2] === indTokens[3]) return true;
        if (decTokens[decTokens.length - 1] === indTokens[indTokens.length - 1]) return true;
        return false;
      }
      return decTokens[decTokens.length - 1] === indTokens[indTokens.length - 1];
    }

    function findChildrenOfDeceased(dec) {
      if (!dec) return [];
      const matches = [];
      (state.individuals || []).forEach(ind => {
        if (!matchDeceasedToChild(dec, ind)) return;
        const age = getOrphanLiveAge(ind);
        if (age === null || age < 18) matches.push({ ind, age });
      });
      return matches;
    }

    function buildOrphanFromMatch(dec, ind, age) {
      const fam = (state.families || []).find(f => String(f.formNo) === String(ind.formNo));
      const allFamInds = (state.individuals || []).filter(i => String(i.formNo) === String(ind.formNo));
      const motherInd = allFamInds.find(i => Number(i.gender) === 2 && (getRelationRole(i.relation).isSpouse || Number(i.marital) === 3 || (getOrphanLiveAge(i) ?? 0) >= 18) && String(i.id) !== String(ind.id));
      const womanRec = motherInd ? (state.women || []).find(w => (w.nationalId && motherInd.nationalId && toEnglishDigits(w.nationalId).trim() === toEnglishDigits(motherInd.nationalId).trim()) || matchNamesFirst3Tokens(w.name, motherInd.fullName)) : null;
      let guardianName = '';
      let guardianRel = 'الأم';
      if (motherInd) {
        guardianName = motherInd.fullName || '';
        guardianRel = 'الأم';
      } else if (fam && fam.head && normalizeCompoundName(fam.head) !== normalizeCompoundName(dec.name)) {
        guardianName = fam.head;
        guardianRel = 'الجد / رب الأسرة';
      }
      const nextRecNo = Math.max(0, ...(state.orphans || []).map(o => Number(o.recNo) || 0)) + 1;
      const eduStageMap = { 1: 'روضة', 2: 'ابتدائي', 3: 'إعدادي', 4: 'ثانوي', 5: 'جامعي', 6: 'جامعي' };
      const eduStage = eduStageMap[Number(ind.eduLevel)] || (Number(ind.enrolled) === 0 ? 'غير ملتحق' : (age === null ? 'غير محدد' : (age < 6 ? 'روضة' : (age <= 12 ? 'ابتدائي' : (age <= 15 ? 'إعدادي' : 'ثانوي')))));
      return {
        id: generateUniqueId(),
        recNo: String(nextRecNo),
        formNo: String(ind.formNo || ''),
        branch: String(ind.branch || fam?.branch || ''),
        fullName: ind.fullName || '',
        nationalId: toEnglishDigits(ind.nationalId || '').trim(),
        dob: ind.dob || '',
        age: age !== null ? String(age) : '',
        gender: Number(ind.gender) === 2 ? '2' : '1',
        isAbroad: Number(ind.isAbroad) === 1 ? 1 : 0,
        abroadCountry: (ind.abroadCountry || '').trim(),
        orphanType: 'يتيم الأب',
        deceasedId: String(dec.id || ''),
        deceasedName: dec.name || '',
        deathCause: (dec.status || 'شهيد').trim(),
        deathDate: dec.date || '',
        guardianName,
        guardianRel,
        guardianWomanId: womanRec ? String(womanRec.id) : '',
        mobile: ind.mobile || fam?.mobile || '',
        eduStage,
        sponsorshipStatus: 'غير مكفول',
        sponsorName: '',
        sponsorshipAmount: '',
        healthNotes: Number(ind.hasDiff) === 1 ? (decodeDiff(ind.hasDiff, ind.diffType, ind.diffOther) || 'حالة صحية / إعاقة') : '',
        adultStatus: '',
        sourceIndId: String(ind.id || '')
      };
    }

    function isOrphanAlreadyRecorded(ind) {
      const nid = toEnglishDigits(ind.nationalId || '').trim();
      const normName = normalizeCompoundName(ind.fullName || '');
      return (state.orphans || []).some(o =>
        (o.sourceIndId && String(o.sourceIndId) === String(ind.id)) ||
        (nid && toEnglishDigits(o.nationalId || '').trim() === nid) ||
        (normName && normalizeCompoundName(o.fullName || '') === normName && String(o.formNo || '') === String(ind.formNo || ''))
      );
    }

    function findWomanIndividual(w) {
      if (!w) return null;
      if (w.sourceIndId) {
        const byId = (state.individuals || []).find(i => String(i.id) === String(w.sourceIndId));
        if (byId) return byId;
      }
      const wNid = toEnglishDigits(w.nationalId || w.idNum || w.nid || '').trim();
      if (wNid) {
        const byNid = (state.individuals || []).find(i => toEnglishDigits(i.nationalId || '').trim() === wNid);
        if (byNid) return byNid;
        const famByNid = (state.families || []).find(f => toEnglishDigits(f.nationalId || '').trim() === wNid);
        if (famByNid) {
          return {
            id: famByNid.id,
            formNo: famByNid.formNo,
            branch: famByNid.branch || '',
            fullName: famByNid.head || '',
            nationalId: famByNid.nationalId || wNid,
            mobile: famByNid.mobile || '',
            relation: 0,
            marital: famByNid.marital || 3,
            gender: 2
          };
        }
      }
      const wNameRaw = (w.name || w.fullName || '').trim();
      if (wNameRaw) {
        const byExact = (state.individuals || []).find(i => (i.fullName || '').trim() === wNameRaw);
        if (byExact) return byExact;
        const wNorm = normalizeCompoundName(wNameRaw);
        if (wNorm) {
          const byNorm = (state.individuals || []).find(i => normalizeCompoundName(i.fullName || '') === wNorm);
          if (byNorm) return byNorm;
        }
      }
      return null;
    }

    function getOrphansForWoman(w) {
      if (!w) return [];
      const wId = String(w.id || '');
      const wNameRaw = (w.name || w.fullName || '').trim();
      const wNid = toEnglishDigits(w.nationalId || w.idNum || w.nid || '').trim();
      return (state.orphans || []).filter(o => {
        if (wId && String(o.guardianWomanId || '') === wId) return true;
        if (wNameRaw && (o.guardianName || '').trim() === wNameRaw) return true;
        if (wNid && toEnglishDigits(o.guardianNid || o.nationalId || '').trim() === wNid) return true;
        return false;
      });
    }

    function getWomanOrphansBadgeHtml(w, wName) {
      const count = getOrphansForWoman(w).length;
      if (!count) return '';
      return `<button type="button" data-view-woman-orphans="${escapeHtml(w.id || '')}" data-woman-name="${escapeHtml(wName || w.name || '')}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-normal cursor-pointer transition shrink-0"><span class="num">${count}</span> <span>${count === 1 ? 'يتيم' : (count === 2 ? 'يتيمان' : 'أيتام')}</span></button>`;
    }

    function findMatchingDeceasedForOrphan(childInd, motherNameNorm = '') {
      const byChild = (state.deceased || []).find(dec => matchDeceasedToChild(dec, childInd));
      if (byChild) return byChild;
      if (motherNameNorm) {
        const cToks = getNameTokens(childInd.fullName || '');
        if (cToks.length >= 3) {
          const byTwo = (state.deceased || []).find(dec => {
            const dToks = getNameTokens(dec.name || '');
            return dToks.length >= 2 && dToks[0] === cToks[1] && dToks[1] === cToks[2];
          });
          if (byTwo) return byTwo;
        }
      }
      return null;
    }

    function buildOrphanFromWidowChild(w, motherInd, childInd, age) {
      const fam = (state.families || []).find(f => String(f.formNo) === String(childInd.formNo));
      const matchedDec = findMatchingDeceasedForOrphan(childInd, normalizeCompoundName(w?.name || motherInd?.fullName || ''));
      const motherName = (w?.name || motherInd?.fullName || '').trim();
      const motherDeceased = (state.deceased || []).find(d => matchNamesFirst3Tokens(d.name || '', motherName));
      const notesNorm = normalizeArabic(w?.notes || '');
      const nextRecNo = Math.max(0, ...(state.orphans || []).map(o => Number(o.recNo) || 0)) + 1;
      const eduStageMap = { 1: 'روضة', 2: 'ابتدائي', 3: 'إعدادي', 4: 'ثانوي', 5: 'جامعي', 6: 'جامعي' };
      const eduStage = eduStageMap[Number(childInd.eduLevel)] || (Number(childInd.enrolled) === 0 ? 'غير ملتحق' : (age === null ? 'غير محدد' : (age < 6 ? 'روضة' : (age <= 12 ? 'ابتدائي' : (age <= 15 ? 'إعدادي' : 'ثانوي')))));
      return {
        id: generateUniqueId(),
        recNo: String(nextRecNo),
        formNo: String(childInd.formNo || motherInd?.formNo || ''),
        branch: String(childInd.branch || motherInd?.branch || fam?.branch || ''),
        fullName: childInd.fullName || '',
        nationalId: toEnglishDigits(childInd.nationalId || '').trim(),
        dob: childInd.dob || '',
        age: age !== null ? String(age) : '',
        gender: Number(childInd.gender) === 2 ? '2' : '1',
        isAbroad: Number(childInd.isAbroad) === 1 ? 1 : 0,
        abroadCountry: (childInd.abroadCountry || '').trim(),
        orphanType: motherDeceased ? 'يتيم الأبوين' : 'يتيم الأب',
        deceasedId: matchedDec ? String(matchedDec.id || '') : '',
        deceasedName: matchedDec ? (matchedDec.name || '') : '',
        deathCause: matchedDec ? ((matchedDec.status || 'شهيد').trim()) : (notesNorm.includes('شهيد') ? 'شهيد' : 'وفاة طبيعية'),
        deathDate: matchedDec ? (matchedDec.date || '') : '',
        guardianName: motherName || (fam?.head || ''),
        guardianRel: motherName ? 'الأم' : 'الجد / رب الأسرة',
        guardianWomanId: w?.id ? String(w.id) : '',
        mobile: motherInd?.mobile || childInd.mobile || fam?.mobile || '',
        eduStage,
        sponsorshipStatus: 'غير مكفول',
        sponsorName: '',
        sponsorshipAmount: '',
        healthNotes: Number(childInd.hasDiff) === 1 ? (decodeDiff(childInd.hasDiff, childInd.diffType, childInd.diffOther) || 'حالة صحية / إعاقة') : '',
        adultStatus: '',
        sourceIndId: String(childInd.id || '')
      };
    }

    function getChildFatherSig(ind) {
      const toks = getNameTokens(ind?.fullName || ind?.name || '');
      return toks.length >= 3 ? (toks[1] + ' ' + toks[2]) : '';
    }

    function getKnownOrphanFatherSigsForForm(formNo, famMembers) {
      const sigs = new Set();
      (famMembers || []).forEach(m => {
        if (findMatchingDeceasedForOrphan(m)) {
          const s = getChildFatherSig(m);
          if (s) sigs.add(s);
        }
      });
      (state.orphans || []).forEach(o => {
        if (String(o.formNo || '') === String(formNo || '')) {
          const s = getChildFatherSig(o);
          if (s) sigs.add(s);
        }
      });
      return sigs;
    }

    function syncOrphansFromRecords(returnAdded = false) {
      if (!Array.isArray(state.orphans)) state.orphans = [];
      if (!Array.isArray(state.excludedOrphanIds)) state.excludedOrphanIds = [];
      const excludedSet = new Set(state.excludedOrphanIds.map(x => toEnglishDigits(String(x)).trim()).filter(Boolean));
      const added = [];

      // بناء فهارس سريعة مرة واحدة O(N)
      const indById = new Map();
      const indByNid = new Map();
      const indByNormName = new Map();
      const indByFormNo = new Map();
      const indByFatherSig = new Map();

      (state.individuals || []).forEach(i => {
        indById.set(String(i.id), i);
        const nid = toEnglishDigits(i.nationalId || '').trim();
        if (nid) indByNid.set(nid, i);
        const n = normalizeCompoundName(i.fullName || '');
        if (n) indByNormName.set(n, i);
        const fNo = String(i.formNo || '');
        if (fNo && fNo !== '—') {
          let list = indByFormNo.get(fNo);
          if (!list) { list = []; indByFormNo.set(fNo, list); }
          list.push(i);
        }
        const toks = getNameTokens(i.fullName || i.name || '');
        if (toks.length >= 3) {
          const sig = toks[1] + ' ' + toks[2];
          let sList = indByFatherSig.get(sig);
          if (!sList) { sList = []; indByFatherSig.set(sig, sList); }
          sList.push({ ind: i, toks });
        }
      });

      // =========================================================================
      // خطوة التنظيف التلقائي: إزالة السجلات غير المطابقة والأحفاد الذين آباؤهم أحياء
      // =========================================================================
      state.orphans = state.orphans.filter(o => {
        const oSrcId = String(o.sourceIndId || '').trim();
        const oNid = toEnglishDigits(o.nationalId || '').trim();
        const oNormName = normalizeCompoundName(o.fullName || '');
        const oFormNo = String(o.formNo || '');

        const childInd = (oSrcId && indById.get(oSrcId)) ||
                         (oNid && indByNid.get(oNid)) ||
                         (oFormNo && oNormName && indByFormNo.get(oFormNo)?.find(i => normalizeCompoundName(i.fullName || '') === oNormName)) ||
                         (oNormName && indByNormName.get(oNormName));

        if (!childInd) {
          return true;
        }

        // 1. استبعاد من تجاوز سن 18 عاماً
        const liveAge = getOrphanLiveAge(childInd);
        if (liveAge !== null && liveAge >= 18) return false;

        const cRole = getRelationRole(childInd.relation);
        const famMembers = childInd.formNo ? (indByFormNo.get(String(childInd.formNo)) || []) : [];

        // استخراج توكنز اسم الطفل لمعرفة اسم والده
        const cToks = getNameTokens(childInd.fullName || childInd.name || '');
        const fatherFirstName = cToks.length >= 2 ? cToks[1] : '';
        const grandfatherName = cToks.length >= 3 ? cToks[2] : '';

        // هل والد الطفل مسجل بالاسم أو الهوية في شاشة الشهداء والمتوفين؟
        const isFatherInDeceased = (state.deceased || []).some(dec => {
          const decNid = toEnglishDigits(dec.nationalId || '').trim();
          if (o.deceasedId && (String(dec.id) === String(o.deceasedId) || decNid === toEnglishDigits(String(o.deceasedId)).trim())) return true;
          return matchDeceasedToChild(dec, childInd);
        });

        // هل والد الطفل موجود وعلى قيد الحياة في نفس الأسرة أو في الأفراد؟
        const fatherLivingInd = famMembers.find(m => {
          if (String(m.id) === String(childInd.id)) return false;
          if (Number(m.gender) !== 1) return false;
          const mToks = getNameTokens(m.fullName || m.name || '');
          if (!mToks.length) return false;
          if (fatherFirstName && mToks[0] === fatherFirstName) {
            if (grandfatherName && mToks.length >= 2 && mToks[1] !== grandfatherName) return false;
            return true;
          }
          return false;
        });

        // هل والد الطفل حي في الأفراد وغير مسجل في الشهداء والمتوفين؟
        const isFatherAliveAndNotDeceased = fatherLivingInd && !(state.deceased || []).some(dec => {
          const dNid = toEnglishDigits(dec.nationalId || '').trim();
          const fNid = toEnglishDigits(fatherLivingInd.nationalId || '').trim();
          if (dNid && fNid && dNid === fNid) return true;
          return matchDeceasedToChild(dec, fatherLivingInd);
        });

        // إذا كان والد الطفل على قيد الحياة وغير متوفى -> يُحذف فوراً (مثل أبناء محمود سفيان)
        if (isFatherAliveAndNotDeceased) {
          return false;
        }

        // فحص الأمهات الأرامل (كنة / زوجة ابن - كود 7 أو 9) في نفس الاستمارة
        const widowMotherInLaw = famMembers.find(m => {
          if (Number(m.gender) !== 2) return false;
          const rRole = getRelationRole(m.relation);
          if (!rRole.isDaughterInLaw) return false;
          return Number(m.marital) === 3 || normalizeArabic(m.marital).includes('ارمل');
        });

        // فحص صفة (حفيد/ة - كود 6 أو 10):
        if (cRole.isGrandchild) {
          // الحالتان الحصريتان لاعتبار الحفيد يتيماً:
          // 1) والده مسجل بالاسم أو الهوية في شاشة الشهداء والمتوفين
          // 2) والدته (كنة) مسجلة كأرملة في نفس الاستمارة
          if (isFatherInDeceased) {
            return true;
          }
          if (widowMotherInLaw) {
            // المعيل هو الأم (الكنة) فقط وليس الجدة
            o.guardianName = widowMotherInLaw.fullName;
            o.guardianRel = 'الأم';
            o.guardianWomanId = widowMotherInLaw.id;
            return true;
          }
          // غير ذلك: يُحذف فوراً ولا يُعتبر يتيماً
          return false;
        }

        return true;
      });

      // فهرسة الأيتام الحاليين للبحث اللحظي O(1)
      const orphansBySrcId = new Map();
      const orphansByNid = new Map();
      const orphansByFormAndName = new Map();

      state.orphans.forEach(o => {
        if (o.sourceIndId) orphansBySrcId.set(String(o.sourceIndId), o);
        const nid = toEnglishDigits(o.nationalId || '').trim();
        if (nid) orphansByNid.set(nid, o);
        const fNo = String(o.formNo || '');
        const normN = normalizeCompoundName(o.fullName || '');
        if (fNo && normN) orphansByFormAndName.set(fNo + '::' + normN, o);
      });

      const addOrEnrich = (rec) => {
        const nid = toEnglishDigits(rec.nationalId || '').trim();
        const srcId = String(rec.sourceIndId || '').trim();
        if ((srcId && excludedSet.has(srcId)) || (nid && excludedSet.has(nid))) return;
        const normName = normalizeCompoundName(rec.fullName || '');
        const fNo = String(rec.formNo || '');

        let existing = (srcId && orphansBySrcId.get(srcId)) ||
                       (nid && orphansByNid.get(nid)) ||
                       (fNo && normName && orphansByFormAndName.get(fNo + '::' + normName));

        if (existing) {
          if (rec.formNo) existing.formNo = rec.formNo;
          if (rec.branch) existing.branch = rec.branch;
          if (rec.age !== undefined && rec.age !== '') existing.age = rec.age;
          if (rec.dob) existing.dob = rec.dob;
          if (rec.guardianName) { existing.guardianName = rec.guardianName; existing.guardianRel = rec.guardianRel || existing.guardianRel || 'الأم'; }
          if (rec.isAbroad !== undefined) { existing.isAbroad = rec.isAbroad; existing.abroadCountry = rec.abroadCountry || ''; }
          if (!existing.guardianWomanId && rec.guardianWomanId) existing.guardianWomanId = rec.guardianWomanId;
          if (!existing.mobile && rec.mobile) existing.mobile = rec.mobile;
          if (!existing.deceasedId && rec.deceasedId) { existing.deceasedId = rec.deceasedId; existing.deceasedName = rec.deceasedName; existing.deathCause = rec.deathCause; existing.deathDate = rec.deathDate; }
          return;
        }
        state.orphans.unshift(rec);
        if (srcId) orphansBySrcId.set(srcId, rec);
        if (nid) orphansByNid.set(nid, rec);
        if (fNo && normName) orphansByFormAndName.set(fNo + '::' + normName, rec);
        added.push(rec);
      };

      const famByNid = new Map();
      const famByNormHead = new Map();
      (state.families || []).forEach(f => {
        const fnid = toEnglishDigits(f.nationalId || '').trim();
        if (fnid) famByNid.set(fnid, f);
        const hn = normalizeCompoundName(f.head || '');
        if (hn) famByNormHead.set(hn, f);
      });

      const fastFindWoman = (w) => {
        if (!w) return null;
        if (w.sourceIndId) {
          const byId = indById.get(String(w.sourceIndId));
          if (byId) return byId;
        }
        const wNid = toEnglishDigits(w.nationalId || w.idNum || w.nid || '').trim();
        if (wNid) {
          const byNid = indByNid.get(wNid);
          if (byNid) return byNid;
        }
        const wNorm = normalizeCompoundName(w.name || w.fullName || '');
        if (wNorm) {
          const byName = indByNormName.get(wNorm);
          if (byName) return byName;
        }
        return null;
      };

      const processedFormMothers = new Set();

      // 1. فحص الأمهات الأرامل المسجلات في شاشة السيدات
      (state.women || []).forEach(w => {
        const stNorm = normalizeArabic(w.status || w.marital || w.socialStatus || '');
        const motherInd = fastFindWoman(w);
        const isWidow = stNorm.includes('ارمل') || (motherInd && Number(motherInd.marital) === 3);
        if (!isWidow) return;
        const formNo = motherInd ? String(motherInd.formNo || '') : '';
        if (!formNo) return;
        processedFormMothers.add(formNo + '::' + motherInd.id);
        const motherRole = getRelationRole(motherInd.relation);
        const allInForm = indByFormNo.get(formNo) || [];
        const famMembers = allInForm.filter(i => String(i.id) !== String(motherInd.id));
        const knownFatherSigs = motherRole.isDaughterInLaw ? getKnownOrphanFatherSigsForForm(formNo, famMembers) : null;

        famMembers.forEach(childInd => {
          const age = getOrphanLiveAge(childInd);
          if (age !== null && age >= 18) return;
          const cRole = getRelationRole(childInd.relation);
          let belongsToMother = false;

          // تم حذف cRole.isGrandchild نهائياً لمنع اعتبار الأحفاد أبناءً للجدة الأرملة
          if (motherRole.isHead || motherRole.isSpouse) {
            if ((cRole.isChild || cRole.isHead || Number.isNaN(cRole.num) || cRole.num === 99) && !cRole.isGrandchild) {
              belongsToMother = true;
            }
          } else if (motherRole.isDaughterInLaw) {
            // والدة الطفل هي زوجة الابن / كنة أرملة في نفس الاستمارة
            if (cRole.isGrandchild || cRole.isChild) {
              const matchedDec = findMatchingDeceasedForOrphan(childInd);
              const fSig = getChildFatherSig(childInd);
              if (matchedDec || (fSig && knownFatherSigs && knownFatherSigs.has(fSig)) || true) {
                // التأكد أن والد الطفل غير حي في الأسرة
                const cToks = getNameTokens(childInd.fullName || childInd.name || '');
                const fName = cToks.length >= 2 ? cToks[1] : '';
                const isFatherAlive = famMembers.some(m => Number(m.gender) === 1 && getNameTokens(m.fullName || '')[0] === fName);
                if (!isFatherAlive || matchedDec) {
                  belongsToMother = true;
                }
              }
            }
          }

          if (belongsToMother) {
            addOrEnrich(buildOrphanFromWidowChild(w, motherInd, childInd, age));
          }
        });
      });

      // 2. فحص الأمهات الأرامل في الأفراد غير المدرجات في السيدات
      (state.individuals || []).forEach(motherInd => {
        if (Number(motherInd.gender) !== 2) return;
        const isWidow = Number(motherInd.marital) === 3 || normalizeArabic(motherInd.marital).includes('ارمل');
        if (!isWidow) return;
        const formNo = String(motherInd.formNo || '');
        if (!formNo || processedFormMothers.has(formNo + '::' + motherInd.id)) return;
        const motherRole = getRelationRole(motherInd.relation);
        const allInForm = indByFormNo.get(formNo) || [];
        const famMembers = allInForm.filter(i => String(i.id) !== String(motherInd.id));
        const knownFatherSigs = motherRole.isDaughterInLaw ? getKnownOrphanFatherSigsForForm(formNo, famMembers) : null;

        famMembers.forEach(childInd => {
          const age = getOrphanLiveAge(childInd);
          if (age !== null && age >= 18) return;
          const cRole = getRelationRole(childInd.relation);

          // تم حذف cRole.isGrandchild نهائياً لمنع اعتبار الأحفاد أبناءً للجدة الأرملة
          if ((motherRole.isHead || motherRole.isSpouse) && (cRole.isChild || Number.isNaN(cRole.num)) && !cRole.isGrandchild) {
            addOrEnrich(buildOrphanFromWidowChild({ name: motherInd.fullName }, motherInd, childInd, age));
          } else if (motherRole.isDaughterInLaw && (cRole.isGrandchild || cRole.isChild)) {
            const matchedDec = findMatchingDeceasedForOrphan(childInd);
            const fSig = getChildFatherSig(childInd);
            if (matchedDec || (fSig && knownFatherSigs && knownFatherSigs.has(fSig)) || true) {
              const cToks = getNameTokens(childInd.fullName || childInd.name || '');
              const fName = cToks.length >= 2 ? cToks[1] : '';
              const isFatherAlive = famMembers.some(m => Number(m.gender) === 1 && getNameTokens(m.fullName || '')[0] === fName);
              if (!isFatherAlive || matchedDec) {
                addOrEnrich(buildOrphanFromWidowChild({ name: motherInd.fullName }, motherInd, childInd, age));
              }
            }
          }
        });
      });

      // 3. مطابقة سريعة لأبناء الشهداء والمتوفين عبر الفهرس
      (state.deceased || []).forEach(dec => {
        const decTokens = getNameTokens(dec.name || dec.fullName || '');
        if (decTokens.length >= 2) {
          const sig = decTokens[0] + ' ' + decTokens[1];
          const candidateChildren = indByFatherSig.get(sig) || [];
          candidateChildren.forEach(({ ind, toks: indTokens }) => {
            const indNid = toEnglishDigits(ind.nationalId || '').trim();
            const decNid = toEnglishDigits(dec.nationalId || '').trim();
            if (indNid && decNid && indNid === decNid) return;
            if (decTokens.join(' ') === indTokens.join(' ')) return;
            let matched = false;
            if (decTokens.length >= 3 && indTokens.length >= 4) {
              if (decTokens[2] === indTokens[3] || decTokens[decTokens.length - 1] === indTokens[indTokens.length - 1]) matched = true;
            } else if (decTokens[decTokens.length - 1] === indTokens[indTokens.length - 1]) {
              matched = true;
            }
            if (matched) {
              const age = getOrphanLiveAge(ind);
              if (age === null || age < 18) {
                addOrEnrich(buildOrphanFromMatch(dec, ind, age));
              }
            }
          });
        }
      });

      return returnAdded ? added : added.length;
    }
    function openWomanOrphans(womanId, womanName) {
      state.orpWomanFilter = { id: String(womanId || ''), name: String(womanName || '') };
      state.orpPage = 1;
      const searchEl = document.getElementById('orp-search');
      if (searchEl) searchEl.value = '';
      switchTab('orphans');
    }

    async function runAutoImportOrphans() {
      if (!state.isAdmin) return;
      const added = syncOrphansFromRecords(true);
      state.modCount++;
      await saveStateToStorage();
      if (!added.length) {
        sendAdminBundleToCloud([{ sheetName: 'Orphans', records: state.orphans }], []);
        refreshAll();
        showToast('تم تحديث بيانات الأيتام الموجودين — لم يتم العثور على أيتام جدد');
        return;
      }
      sendAdminBundleToCloud([{ sheetName: 'Orphans', records: state.orphans }], []);
      refreshAll();
      showToast(`تم استخراج وربط ${added.length} يتيم/ة وتحديث البيانات`);
    }

    
    // =========================================================================
    // دوال الأيتام المحسّنة واستخراج بيانات الأم المسؤولة
    // =========================================================================
    function getOrphanMotherInfo(o) {
      if (!o) return { name: '—', status: '—' };
      let motherName = (o.motherName || '').trim();
      let motherStatus = (o.motherStatus || '').trim();
      let womanRec = null;

      // 1. البحث عبر معرّف السيدة المرتبطة إن وجد
      if (o.guardianWomanId) {
        womanRec = (state.women || []).find(w => String(w.id) === String(o.guardianWomanId));
      }

      // 2. البحث عبر رقم استمارة الأسرة في الأفراد عن أم / أرملة / ربة أسرة
      if (!womanRec && o.formNo && o.formNo !== '—') {
        const famMembers = (state.individuals || []).filter(i => String(i.formNo) === String(o.formNo));
        const femaleHeadOrWidow = famMembers.find(i => Number(i.gender) === 2 && (Number(i.relation) === 0 || Number(i.marital) === 3));
        if (femaleHeadOrWidow) {
          if (!motherName) motherName = femaleHeadOrWidow.fullName;
          if (!motherStatus) motherStatus = Number(femaleHeadOrWidow.marital) === 3 ? 'أرملة' : 'معيلة';
          womanRec = (state.women || []).find(w => (w.nationalId && femaleHeadOrWidow.nationalId && toEnglishDigits(w.nationalId).trim() === toEnglishDigits(femaleHeadOrWidow.nationalId).trim()) || matchNamesFirst3Tokens(w.name, femaleHeadOrWidow.fullName));
        } else {
          const anyMother = famMembers.find(i => Number(i.gender) === 2 && (Number(i.relation) === 1 || Number(i.relation) === 3));
          if (anyMother) {
            if (!motherName) motherName = anyMother.fullName;
            if (!motherStatus) motherStatus = Number(anyMother.marital) === 3 ? 'أرملة' : 'معيلة';
          }
        }
      }

      // 3. البحث عبر اسم الوصي إذا كانت الوصية هي الأم
      if (!motherName && o.guardianName && (!o.guardianRel || o.guardianRel === 'الأم' || o.guardianRel.includes('أم'))) {
        motherName = o.guardianName.trim();
        if (!motherStatus) motherStatus = 'معيلة';
      }

      // 4. مطابقة السيدة من سجل السيدات إن وُجدت
      if (womanRec) {
        if (!motherName) motherName = (womanRec.name || '').trim();
        if (!motherStatus) {
          const st = normalizeArabic(womanRec.status || '');
          motherStatus = st.includes('ارمل') ? 'أرملة' : (st.includes('مطلق') ? 'مطلقة' : 'معيلة');
        }
      }

      if (!motherName) motherName = '—';
      if (!motherStatus) motherStatus = (motherName !== '—') ? 'معيلة' : '—';
      return { name: motherName, status: motherStatus };
    }

    // دوال جلب السجلات المفلترة للأقسام
    function getFilteredOrphans() {
      const q = normalizeArabic(document.getElementById('orp-search')?.value || '');
      const br = document.getElementById('orp-branch')?.value || '';
      const sp = document.getElementById('orp-sponsorship')?.value || '';
      const ageF = document.getElementById('orp-age-filter')?.value || '';
      const allOrps = state.orphans || [];

      return allOrps.filter(o => {
        if (state.orpWomanFilter) {
          const wf = state.orpWomanFilter;
          const matchById = wf.id && String(o.guardianWomanId || '') === String(wf.id);
          const matchByName = wf.name && normalizeArabic(o.guardianName || '') === normalizeArabic(wf.name);
          if (!matchById && !matchByName) return false;
        }
        const orpBranch = o.branch || (state.families.find(f => String(f.formNo) === String(o.formNo))?.branch) || '';
        if (br && !matchesBranch(orpBranch, br)) return false;
        if (sp && (o.sponsorshipStatus || 'غير مكفول').trim() !== sp) return false;
        const liveAge = getOrphanLiveAge(o);
        if (ageF === 'under18' && (liveAge === null || liveAge >= 18)) return false;
        if (ageF === '18plus' && (liveAge === null || liveAge < 18)) return false;
        if (q) {
          const mInfo = getOrphanMotherInfo(o);
          const hay = normalizeArabic(`${o.recNo || ''} ${o.formNo || ''} ${decodeBranch(o.branch)} ${o.fullName || ''} ${o.nationalId || ''} ${o.guardianName || ''} ${o.deceasedName || ''} ${mInfo.name} ${mInfo.status} ${o.mobile || ''}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function getFilteredInjured() {
      const q = normalizeArabic(document.getElementById('inj-search')?.value || '');
      const st = normalizeArabic(document.getElementById('inj-status')?.value || '');
      return (state.injured || []).filter(m => {
        const stVal = normalizeArabic(m.status || m.state || '');
        if (!stVal.includes('مصاب') && !stVal.includes('مريض') && !stVal.includes('جريح')) return false;
        if (st && !stVal.includes(st)) return false;
        if (q) {
          const hay = normalizeArabic(`${m.recNo || m.id || ''} ${m.status || ''} ${m.name || ''} ${m.nationalId || ''} ${m.place || ''} ${m.desc || ''} ${decodeBranch(m.branch)}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function getFilteredDeceased() {
      const q = normalizeArabic(document.getElementById('dec-search')?.value || '');
      const st = normalizeArabic(document.getElementById('dec-status')?.value || '');
      return (state.deceased || []).filter(m => {
        if (st && normalizeArabic(m.status || '') !== st) return false;
        if (q) {
          const hay = normalizeArabic(`${m.recNo || m.id || ''} ${m.status || ''} ${m.name || ''} ${m.nationalId || ''} ${m.place || ''} ${m.desc || ''} ${decodeBranch(m.branch)}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function getFilteredWomen() {
      const q = normalizeArabic(document.getElementById('wom-search')?.value || '');
      const st = normalizeArabic(document.getElementById('wom-status')?.value || '');
      return (state.women || []).filter(w => {
        const wStatus = normalizeArabic(w.status || w.socialStatus || '');
        if (st && !wStatus.includes(st)) return false;
        if (q) {
          const hay = normalizeArabic(`${w.recNo || ''} ${w.name || ''} ${w.nationalId || ''} ${w.status || ''} ${w.guardian || ''} ${w.notes || ''} ${decodeBranch(w.branch)}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    // =========================================================================
    // دوال تصدير الجداول المفلترة بصيغة Excel (CSV تدعم اللغة العربية بـ UTF-8 BOM)
    // =========================================================================
    function downloadCsvWithBom(filename, headers, rows) {
      // تصحيح الامتداد ليصبح .xlsx دائماً
      const targetFilename = (filename || 'سجل_البيانات.xlsx').replace(/\.csv$/i, '') + '.xlsx';

      // 1. إذا كانت مكتبة SheetJS متاحة، أنشئ ملف Excel حقيقي (.xlsx) منسق ومجهز
      if (typeof XLSX !== 'undefined') {
        try {
          // بناء مصفوفة البيانات بالكامل (العناوين أولاً ثم الصفوف)
          const aoaData = [headers, ...rows.map(r => r.map(c => c ?? ''))];
          const ws = XLSX.utils.aoa_to_sheet(aoaData);

          // ضبط اتجاه ورقة العمل من اليمين لليسار (RTL) تلقائياً
          ws['!views'] = [{ rightToLeft: true }];

          // فحص وتعيين خصائص الخلايا لضمان بقاء الهويات والجوالات كنصوص
          const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
          for (let R = range.s.r; R <= range.e.r; ++R) {
            for (let C = range.s.c; C <= range.e.c; ++C) {
              const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
              const cell = ws[cellAddress];
              if (!cell) continue;

              if (R === 0) {
                cell.t = 's';
                continue;
              }

              const headerName = String(headers[C] || '').trim();
              const strVal = String(cell.v ?? '').trim();

              // الحقول التي يجب الحفاظ عليها كنصوص صريحة (هوية، جوال، هاتف، رقم استمارة، تاريخ)
              const isTextCol = /هوية|جوال|هاتف|تلفون|استمارة|تاريخ|وطني/i.test(headerName);
              const looksLikeIdOrPhone = /^0\d+/.test(strVal) || /^\d{8,14}$/.test(strVal);

              if (isTextCol || looksLikeIdOrPhone) {
                cell.t = 's'; // Explicit String
                cell.v = strVal;
                cell.z = '@'; // Explicit Text format in Excel
              } else if (cell.v !== '' && !isNaN(Number(cell.v)) && typeof cell.v !== 'boolean') {
                cell.t = 'n';
                cell.v = Number(cell.v);
              }
            }
          }

          // ضبط عرض الأعمدة تلقائياً (Auto-fit column widths) بناءً على أطول نص
          const calcLen = (s) => {
            if (!s) return 0;
            let len = 0;
            const str = String(s);
            for (let i = 0; i < str.length; i++) {
              len += str.charCodeAt(i) > 255 ? 1.25 : 1.0;
            }
            return Math.ceil(len);
          };

          const colWidths = headers.map((header, colIdx) => {
            let maxChars = calcLen(header);
            rows.forEach(row => {
              const val = row[colIdx];
              if (val !== undefined && val !== null) {
                maxChars = Math.max(maxChars, calcLen(val));
              }
            });
            // عرض مناسب ومريح مع حد أدنى 12 وحد أقصى 60 لمنع التقطيع أو رموز ###
            return { wch: Math.min(60, Math.max(12, maxChars + 4)) };
          });
          ws['!cols'] = colWidths;

          // إنشاء المصنف وإضافة ورقة العمل
          const wb = XLSX.utils.book_new();
          const cleanSheetName = (targetFilename.replace(/\.[^/.]+$/, '').replace(/[\\/*?:\[\]]/g, '_') || 'سجل_البيانات').slice(0, 31);
          XLSX.utils.book_append_sheet(wb, ws, cleanSheetName);

          // تنزيل ملف .xlsx
          try {
            XLSX.writeFile(wb, targetFilename);
          } catch (writeErr) {
            const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = targetFilename;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }, 150);
          }

          showToast(`تم تصدير ${rows.length} سجل إلى ملف Excel (.xlsx) بنجاح`, 'success');
          return;
        } catch (err) {
          console.warn('XLSX export error, falling back to CSV:', err);
        }
      }

      // 2. خطة بديلة (Fallback) في حال عدم توفر مكتبة XLSX
      const csvFilename = targetFilename.replace(/\.xlsx$/i, '.csv');
      const escCsv = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
      const lines = [headers.map(escCsv).join(',')];
      rows.forEach(r => {
        lines.push(r.map(escCsv).join(','));
      });
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = csvFilename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 150);
      showToast(`تم تصدير ${rows.length} سجل إلى ملف Excel بنجاح`, 'success');
    }

function getFilteredPrisoners() {
      const q = normalizeArabic(document.getElementById('pris-search')?.value || '');
      return (state.injured || []).filter(m => {
        const stVal = normalizeArabic(m.status || m.state || '');
        if (!stVal.includes('اسير') && !stVal.includes('أسير')) return false;
        const hay = normalizeArabic(`${m.recNo || m.id || ''} ${m.name || ''} ${m.nationalId || ''} ${m.date || ''} ${m.place || ''} ${m.desc || ''}`);
        if (q && !hay.includes(q)) return false;
        return true;
      });
    }

    function getFilteredAbroad() {
      const q = normalizeArabic(document.getElementById('a-search')?.value || '');
      const co = document.getElementById('a-country')?.value || '';
      const linkFilter = document.getElementById('a-link-filter')?.value || '';
      const allAbr = state.abroad || [];
      return allAbr.filter((a, idx) => {
        const recNum = a.recNo || (idx + 1);
        const hasValidId = /^\d{9}$/.test((a.nationalId || '').trim());
        if (linkFilter === 'linked' && !hasValidId) return false;
        if (linkFilter === 'waiting' && hasValidId) return false;
        if (q && !normalizeArabic(`${recNum} ${a.name} ${a.nationalId || ''} ${a.country} ${decodeBranch(a.branch)}`).includes(q)) return false;
        if (co && (a.country || '').trim() !== co) return false;
        return true;
      });
    }

    function handleAdminExportExcel() {
      if (!state.isAdmin) {
        showToast('هذه الميزة متاحة للمدير فقط');
        return;
      }
      closeModalEl('modal-sync');
      const sel = document.getElementById('admin-export-section-select')?.value || 'current';
      let targetSection = sel;
      let isCurrentSlice = false;

      if (sel === 'current') {
        const activeTab = state.activeTab;
        if (['families', 'individuals', 'orphans', 'women', 'deceased', 'injured', 'prisoners', 'abroad'].includes(activeTab)) {
          targetSection = activeTab;
          isCurrentSlice = true;
        } else if (['special', 'education', 'work'].includes(activeTab)) {
          targetSection = 'individuals';
          isCurrentSlice = true;
        } else if (activeTab === 'housing') {
          targetSection = 'families';
          isCurrentSlice = true;
        } else {
          showToast('يرجى فتح أحد أقسام الجداول أولاً أو تحديد قسم من القائمة');
          return;
        }
      }

      const dateStr = new Date().toISOString().slice(0, 10);
      const getSlice = (list, page) => {
        if (!isCurrentSlice) return list;
        const totalPages = Math.max(1, Math.ceil(list.length / state.pageSize));
        const curPage = Math.min(Math.max(1, page || 1), totalPages);
        const start = (curPage - 1) * state.pageSize;
        return list.slice(start, start + state.pageSize);
      };

      if (targetSection === 'families') {
        const allList = getFilteredFamilies();
        const list = getSlice(allList, state.fPage);
        if (!list.length) { showToast('لا توجد بيانات أسر مطابقة للتصدير'); return; }
        const headers = ['رقم الاستمارة', 'الفرع', 'اسم رب الأسرة', 'رقم الهوية', 'الجوال', 'عدد الذكور', 'عدد الإناث', 'إجمالي الأفراد', 'الدخل الشهري', 'المساعدات', 'ملاحظات'];
        const rows = list.map(f => [
          f.formNo || '', decodeBranch(f.branch), f.head || '', f.nationalId || '', f.mobile || '',
          f.males || 0, f.females || 0, (Number(f.males) || 0) + (Number(f.females) || 0),
          f.income || '', MAP_AID_TYPE[f.aidType] || '', f.notes || ''
        ]);
        const filename = isCurrentSlice ? `سجل_الأسر_صفحة_${state.fPage || 1}_${dateStr}.xlsx` : `سجل_الأسر_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      } else if (targetSection === 'individuals') {
        const allList = getFilteredIndividuals();
        const list = getSlice(allList, state.iPage);
        if (!list.length) { showToast('لا توجد بيانات أفراد مطابقة للتصدير'); return; }
        const headers = ['رقم الاستمارة', 'الفرع', 'الاسم الكامل', 'رقم الهوية', 'تاريخ الميلاد', 'العمر', 'الجنس', 'الحالة الاجتماعية', 'القرابة', 'التعليم', 'العمل', 'خارج البلاد', 'الدولة', 'الجوال'];
        const rows = list.map(i => {
          const pFam = (state.families || []).find(f => String(f.formNo) === String(i.formNo));
          const indBranch = i.branch || pFam?.branch || '';
          const indMobile = i.mobile || pFam?.mobile || '';
          return [
            i.formNo || '', decodeBranch(indBranch), i.fullName || '', i.nationalId || '', i.dob || '',
            getEffectiveAge(i) !== null ? getEffectiveAge(i) : '', MAP_GENDER[i.gender] || '', decodeMarital(i.marital),
            MAP_REL[i.relation] || '', MAP_EDU_LEVEL[i.eduLevel] || '', decodeJob(i.jobCode),
            Number(i.isAbroad) === 1 ? 'نعم' : 'لا', i.abroadCountry || '', indMobile
          ];
        });
        const filename = isCurrentSlice ? `سجل_الأفراد_صفحة_${state.iPage || 1}_${dateStr}.xlsx` : `سجل_الأفراد_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      } else if (targetSection === 'orphans') {
        const allList = getFilteredOrphans();
        const list = getSlice(allList, state.orpPage);
        if (!list.length) { showToast('لا توجد بيانات أيتام مطابقة للتصدير'); return; }
        const headers = ['الرقم', 'الفرع', 'رقم الاستمارة', 'اسم اليتيم رباعي', 'رقم الهوية', 'تاريخ الميلاد', 'العمر', 'الجنس', 'نوع اليتم', 'الأب المتوفى', 'سبب الوفاة', 'تاريخ الوفاة', 'الأم المسؤولة', 'صفة وحالة الأم', 'اسم المعيل / الوصي', 'صلة المعيل', 'جوال التواصل', 'المرحلة الدراسية', 'حالة الكفالة', 'الجهة الكافلة', 'خارج البلاد', 'الدولة'];
        const rows = list.map(o => {
          const m = getOrphanMotherInfo(o);
          return [
            o.recNo || '', decodeBranch(o.branch), o.formNo || '', o.fullName || '', o.nationalId || '',
            o.dob || '', getOrphanLiveAge(o) !== null ? getOrphanLiveAge(o) : '', MAP_GENDER[o.gender] || '',
            o.orphanType || 'يتيم الأب', o.deceasedName || '', o.deathCause || '', o.deathDate || '',
            m.name, m.status, o.guardianName || '', o.guardianRel || '', o.mobile || '', o.eduStage || '',
            o.sponsorshipStatus || 'غير مكفول', o.sponsorName || '', Number(o.isAbroad) === 1 ? 'نعم' : 'لا', o.abroadCountry || ''
          ];
        });
        const filename = isCurrentSlice ? `سجل_الأيتام_صفحة_${state.orpPage || 1}_${dateStr}.xlsx` : `سجل_الأيتام_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      } else if (targetSection === 'women') {
        const allList = getFilteredWomen();
        const list = getSlice(allList, state.womPage);
        if (!list.length) { showToast('لا توجد بيانات سيدات مطابقة للتصدير'); return; }
        const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'الحالة الاجتماعية', 'المهنة', 'المعيل', 'رقم الجوال', 'الشرح والملاحظات'];
        const rows = list.map(w => [
          w.recNo || '', decodeBranch(w.branch), w.name || w.fullName || '', w.nationalId || '',
          w.status || '', decodeJob(w.jobCode), w.guardian || '', w.mobile || '', w.notes || ''
        ]);
        const filename = isCurrentSlice ? `سجل_السيدات_صفحة_${state.womPage || 1}_${dateStr}.xlsx` : `سجل_السيدات_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      } else if (targetSection === 'deceased') {
        const allList = getFilteredDeceased();
        const list = getSlice(allList, state.decPage);
        if (!list.length) { showToast('لا توجد بيانات شهداء أو متوفين مطابقة للتصدير'); return; }
        const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'الحالة', 'تاريخ الاستشهاد/الوفاة', 'المكان', 'الشرح والتفاصيل', 'اسم رب الأسرة'];
        const rows = list.map(dec => [
          dec.recNo || dec.id || '', decodeBranch(dec.branch), dec.name || '', dec.nationalId || '',
          dec.status || '', dec.date || '', dec.place || '', dec.desc || '', dec.headName || ''
        ]);
        const filename = isCurrentSlice ? `سجل_الشهداء_والمتوفين_صفحة_${state.decPage || 1}_${dateStr}.xlsx` : `سجل_الشهداء_والمتوفين_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      } else if (targetSection === 'injured') {
        const allList = getFilteredInjured();
        const list = getSlice(allList, state.injPage);
        if (!list.length) { showToast('لا توجد بيانات مصابين مطابقة للتصدير'); return; }
        const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'التصنيف', 'تاريخ الإصابة', 'مكان الإصابة', 'طبيعة الإصابة / الوصف', 'الجوال'];
        const rows = list.map(inj => [
          inj.recNo || inj.id || '', decodeBranch(inj.branch), inj.name || inj.fullName || '', inj.nationalId || '',
          inj.status || '', inj.date || '', inj.place || '', inj.desc || '', inj.mobile || ''
        ]);
        const filename = isCurrentSlice ? `سجل_المصابين_صفحة_${state.injPage || 1}_${dateStr}.xlsx` : `سجل_المصابين_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      } else if (targetSection === 'prisoners') {
        const allList = getFilteredPrisoners();
        const list = getSlice(allList, state.prisPage);
        if (!list.length) { showToast('لا توجد بيانات أسرى مطابقة للتصدير'); return; }
        const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'الحالة', 'تاريخ الاعتقال/الأسر', 'مكان الاعتقال', 'الشرح والتفاصيل', 'الجوال'];
        const rows = list.map(pris => [
          pris.recNo || pris.id || '', decodeBranch(pris.branch), pris.name || pris.fullName || '', pris.nationalId || '',
          pris.status || '', pris.date || '', pris.place || '', pris.desc || '', pris.mobile || ''
        ]);
        const filename = isCurrentSlice ? `سجل_الأسرى_صفحة_${state.prisPage || 1}_${dateStr}.xlsx` : `سجل_الأسرى_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      } else if (targetSection === 'abroad') {
        const allList = getFilteredAbroad();
        const list = getSlice(allList, state.aPage);
        if (!list.length) { showToast('لا توجد بيانات خارج البلاد مطابقة للتصدير'); return; }
        const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'الدولة', 'حالة الارتباط', 'الجوال'];
        const rows = list.map((abr, idx) => {
          const hasValidId = /^\d{9}$/.test((abr.nationalId || '').trim());
          return [
            abr.recNo || (idx + 1), decodeBranch(abr.branch), abr.name || '', abr.nationalId || '',
            abr.country || '', hasValidId ? 'مربوط بالنظام' : 'بانتظار الهوية', abr.mobile || ''
          ];
        });
        const filename = isCurrentSlice ? `سجل_خارج_البلاد_صفحة_${state.aPage || 1}_${dateStr}.xlsx` : `سجل_خارج_البلاد_${dateStr}.xlsx`;
        downloadCsvWithBom(filename, headers, rows);
      }
    }


    function exportCurrentFamiliesCsv() {
      const list = getFilteredFamilies();
      if (!list.length) { showToast('لا توجد بيانات أسر مطابقة للتصدير'); return; }
      const headers = ['رقم الاستمارة', 'الفرع', 'اسم رب الأسرة', 'رقم الهوية', 'الجوال', 'عدد الذكور', 'عدد الإناث', 'إجمالي الأفراد', 'الدخل الشهري', 'المساعدات', 'ملاحظات'];
      const rows = list.map(f => [
        f.formNo || '', decodeBranch(f.branch), f.head || '', f.nationalId || '', f.mobile || '',
        f.males || 0, f.females || 0, (Number(f.males) || 0) + (Number(f.females) || 0),
        f.income || '', MAP_AID_TYPE[f.aidType] || '', f.notes || ''
      ]);
      downloadCsvWithBom(`سجل_الأسر_${new Date().toISOString().slice(0, 10)}.xlsx`, headers, rows);
    }

    function exportCurrentIndividualsCsv() {
      const list = getFilteredIndividuals();
      if (!list.length) { showToast('لا توجد بيانات أفراد مطابقة للتصدير'); return; }
      const headers = ['رقم الاستمارة', 'الفرع', 'الاسم الكامل', 'رقم الهوية', 'تاريخ الميلاد', 'العمر', 'الجنس', 'الحالة الاجتماعية', 'القرابة', 'التعليم', 'العمل', 'خارج البلاد', 'الدولة', 'الجوال'];
      const rows = list.map(i => [
        i.formNo || '', decodeBranch(i.branch), i.fullName || '', i.nationalId || '', i.dob || '',
        getEffectiveAge(i) !== null ? getEffectiveAge(i) : '', MAP_GENDER[i.gender] || '', decodeMarital(i.marital),
        MAP_REL[i.relation] || '', MAP_EDU_LEVEL[i.eduLevel] || '', decodeJob(i.jobCode),
        Number(i.isAbroad) === 1 ? 'نعم' : 'لا', i.abroadCountry || '', i.mobile || ''
      ]);
      downloadCsvWithBom(`سجل_الأفراد_${new Date().toISOString().slice(0, 10)}.xlsx`, headers, rows);
    }

    function exportCurrentOrphansCsv() {
      const list = getFilteredOrphans();
      if (!list.length) { showToast('لا توجد بيانات أيتام مطابقة للتصدير'); return; }
      const headers = ['الرقم', 'الفرع', 'رقم الاستمارة', 'اسم اليتيم رباعي', 'رقم الهوية', 'تاريخ الميلاد', 'العمر', 'الجنس', 'نوع اليتم', 'الأب المتوفى', 'سبب الوفاة', 'تاريخ الوفاة', 'الأم المسؤولة', 'صفة وحالة الأم', 'اسم المعيل / الوصي', 'صلة المعيل', 'جوال التواصل', 'المرحلة الدراسية', 'حالة الكفالة', 'الجهة الكافلة', 'خارج البلاد', 'الدولة'];
      const rows = list.map(o => {
        const m = getOrphanMotherInfo(o);
        return [
          o.recNo || '', decodeBranch(o.branch), o.formNo || '', o.fullName || '', o.nationalId || '',
          o.dob || '', getOrphanLiveAge(o) !== null ? getOrphanLiveAge(o) : '', MAP_GENDER[o.gender] || '',
          o.orphanType || 'يتيم الأب', o.deceasedName || '', o.deathCause || '', o.deathDate || '',
          m.name, m.status, o.guardianName || '', o.guardianRel || '', o.mobile || '', o.eduStage || '',
          o.sponsorshipStatus || 'غير مكفول', o.sponsorName || '', Number(o.isAbroad) === 1 ? 'نعم' : 'لا', o.abroadCountry || ''
        ];
      });
      downloadCsvWithBom(`سجل_الأيتام_${new Date().toISOString().slice(0, 10)}.xlsx`, headers, rows);
    }

    function exportCurrentInjuredCsv() {
      const list = getFilteredInjured();
      if (!list.length) { showToast('لا توجد بيانات مصابين مطابقة للتصدير'); return; }
      const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'التصنيف', 'تاريخ الإصابة', 'مكان الإصابة', 'طبيعة الإصابة / الوصف', 'الجوال'];
      const rows = list.map(inj => [
        inj.recNo || inj.id || '', decodeBranch(inj.branch), inj.name || inj.fullName || '', inj.nationalId || '',
        inj.status || '', inj.date || '', inj.place || '', inj.desc || '', inj.mobile || ''
      ]);
      downloadCsvWithBom(`سجل_المصابين_${new Date().toISOString().slice(0, 10)}.xlsx`, headers, rows);
    }

    function exportCurrentDeceasedCsv() {
      const list = getFilteredDeceased();
      if (!list.length) { showToast('لا توجد بيانات شهداء مطابقة للتصدير'); return; }
      const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'الحالة', 'تاريخ الاستشهاد/الوفاة', 'المكان', 'الشرح والتفاصيل', 'اسم رب الأسرة'];
      const rows = list.map(dec => [
        dec.recNo || dec.id || '', decodeBranch(dec.branch), dec.name || '', dec.nationalId || '',
        dec.status || '', dec.date || '', dec.place || '', dec.desc || '', dec.headName || ''
      ]);
      downloadCsvWithBom(`سجل_الشهداء_والمتوفين_${new Date().toISOString().slice(0, 10)}.xlsx`, headers, rows);
    }

    function exportCurrentWomenCsv() {
      const list = getFilteredWomen();
      if (!list.length) { showToast('لا توجد بيانات سيدات مطابقة للتصدير'); return; }
      const headers = ['الرقم', 'الفرع', 'الاسم', 'رقم الهوية', 'الحالة الاجتماعية', 'المهنة', 'المعيل', 'رقم الجوال', 'الشرح والملاحظات'];
      const rows = list.map(w => [
        w.recNo || '', decodeBranch(w.branch), w.name || w.fullName || '', w.nationalId || '',
        w.status || '', decodeJob(w.jobCode), w.guardian || '', w.mobile || '', w.notes || ''
      ]);
      downloadCsvWithBom(`سجل_السيدات_${new Date().toISOString().slice(0, 10)}.xlsx`, headers, rows);
    }

    function renderOrphans() {
      syncViewButtonsUI();
      const q = normalizeArabic(document.getElementById('orp-search')?.value || '');
      const br = document.getElementById('orp-branch')?.value || '';
      const sp = document.getElementById('orp-sponsorship')?.value || '';
      const ageF = document.getElementById('orp-age-filter')?.value || '';
      const allOrps = state.orphans || [];

      const countEl = document.getElementById('orp-result-count');
      const sumEl = document.getElementById('orp-summary');
      const totalCnt = allOrps.length;
      const under18Cnt = allOrps.filter(o => { const a = getOrphanLiveAge(o); return a !== null && a < 18; }).length;
      const sponsoredCnt = allOrps.filter(o => (o.sponsorshipStatus || '').trim() === 'مكفول').length;
      const unsponsoredCnt = totalCnt - sponsoredCnt;

      if (sumEl) {
        sumEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">إجمالي الأيتام</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${totalCnt}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">دون 18 عاماً</span><span class="text-base sm:text-lg font-normal text-teal-700 num shrink-0">${under18Cnt}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">المكفولون</span><span class="text-base sm:text-lg font-normal text-emerald-700 num shrink-0">${sponsoredCnt}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">غير المكفولين (بحاجة لكفالة)</span><span class="text-base sm:text-lg font-normal text-rose-700 num shrink-0">${unsponsoredCnt}</span></div>`;
      }

      const filterBar = document.getElementById('orp-woman-filter-bar');
      if (filterBar) {
        if (state.orpWomanFilter && (state.orpWomanFilter.id || state.orpWomanFilter.name)) {
          filterBar.classList.remove('hidden');
          filterBar.innerHTML = `<span>عرض أبناء السيدة: <strong class="font-normal text-teal-900">${escapeHtml(state.orpWomanFilter.name)}</strong></span><button type="button" data-action="clear-orp-woman-filter" class="px-2 py-0.5 rounded-lg bg-white border border-teal-200 text-teal-800 hover:bg-teal-100 cursor-pointer">إظهار الكل ×</button>`;
        } else {
          filterBar.classList.add('hidden');
          filterBar.innerHTML = '';
        }
      }

      const list = getFilteredOrphans();
      list.forEach((o, i) => { o.recNo = i + 1; });

      if (countEl) countEl.textContent = list.length;
      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (state.orpPage > totalPages) state.orpPage = totalPages;
      if (state.orpPage < 1) state.orpPage = 1;
      const start = (state.orpPage - 1) * pageSize;
      const slice = list.slice(start, start + pageSize);
      const container = document.getElementById('orp-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500">لا توجد سجلات أيتام مطابقة</div>';
      } else if (state.orpView === 'cards') {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map((o, idx) => {
          const recNo = start + idx + 1;
          o.recNo = recNo;
          const liveAge = getOrphanLiveAge(o);
          const is18Plus = liveAge !== null && liveAge >= 18;
          const isAgeUnknown = liveAge === null;
          const linkedInd = o.sourceIndId ? (state.individuals || []).find(i => String(i.id) === String(o.sourceIndId)) : null;
          const isOrpAbroad = Number(o.isAbroad) === 1 || (linkedInd && Number(linkedInd.isAbroad) === 1);
          const abroadCountry = (o.abroadCountry || linkedInd?.abroadCountry || '').trim();
          const isSponsored = (o.sponsorshipStatus || '').trim() === 'مكفول';
          return `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${escapeHtml(recNo)}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate">${escapeHtml(o.fullName || '—')}</h3>
                <span class="text-[11px] px-2 py-0.5 rounded-full border ${isSponsored ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'} shrink-0">${escapeHtml(o.sponsorshipStatus || 'غير مكفول')}</span>
                ${isOrpAbroad ? `<span class="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">خارج البلاد${abroadCountry ? ' - ' + escapeHtml(abroadCountry) : ''}</span>` : ''}
                ${isAgeUnknown ? `<span class="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 shrink-0">العمر غير محدد</span>` : ''}
                ${is18Plus ? `<span class="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 shrink-0">بلغ 18 عاماً${o.adultStatus ? ' • ' + escapeHtml(o.adultStatus) : ''}</span>` : ''}
              </div>
              <button type="button" data-action-menu="orphan" data-id="${o.id}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex flex-wrap items-center justify-start gap-x-2 gap-y-0.5 text-[12.5px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100">
              <span><span class="text-slate-400">الفرع:</span> <span class="text-slate-700">${escapeHtml(decodeBranch(o.branch))}</span></span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">العمر:</span> <span class="num text-slate-700">${liveAge !== null ? liveAge + ' سنة' : '—'}</span> (${MAP_GENDER[o.gender] || '—'})</span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">الأب المتوفى:</span> <span class="text-slate-800 font-medium">${escapeHtml(o.deceasedName || '—')}</span></span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">الأم المسؤولة:</span> <span class="text-teal-700 font-medium">${escapeHtml(getOrphanMotherInfo(o).name)}</span> <span class="text-[11px] text-slate-500">(${escapeHtml(getOrphanMotherInfo(o).status)})</span></span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">المعيل:</span> <span class="text-slate-700">${escapeHtml(o.guardianName || '—')}</span></span>
              <span class="text-slate-300">•</span>
              <span><span class="text-slate-400">جوال:</span> <span class="num text-slate-700">${escapeHtml(formatMobile(o.mobile))}</span></span>
            </div>
          </div>`;
        }).join('')}</div>`;
      } else {
        container.innerHTML = `<div class="table-wrap"><table class="table-dense">
          <thead><tr><th>الرقم</th><th>الفرع</th><th class="col-name">اسم اليتيم رباعي</th><th>رقم الهوية</th><th>العمر والجنس</th><th>الأب المتوفى</th><th>الأم المسؤولة والحالة</th><th>اسم المعيل / الوصي</th><th>جوال التواصل</th><th>حالة الكفالة</th><th class="no-print text-center w-14">المزيد</th></tr></thead>
          <tbody>${slice.map((o, idx) => {
            const recNo = start + idx + 1;
            o.recNo = recNo;
            const liveAge = getOrphanLiveAge(o);
            const is18Plus = liveAge !== null && liveAge >= 18;
            const isAgeUnknown = liveAge === null;
            const linkedInd = o.sourceIndId ? (state.individuals || []).find(i => String(i.id) === String(o.sourceIndId)) : null;
            const isOrpAbroad = Number(o.isAbroad) === 1 || (linkedInd && Number(linkedInd.isAbroad) === 1);
            const abroadCountry = (o.abroadCountry || linkedInd?.abroadCountry || '').trim();
            const isSponsored = (o.sponsorshipStatus || '').trim() === 'مكفول';
            return `<tr>
            <td class="num font-normal text-blue-700">${escapeHtml(recNo)}</td>
            <td class="font-normal text-slate-700 whitespace-nowrap">${escapeHtml(decodeBranch(o.branch))}</td>
            <td class="font-normal text-slate-900 col-name"><div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(o.fullName || '—')}</span>${isOrpAbroad ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-normal shrink-0">خارج البلاد${abroadCountry ? ' - ' + escapeHtml(abroadCountry) : ''}</span>` : ''}${isAgeUnknown ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-[11px] font-normal shrink-0">العمر غير محدد</span>` : ''}${is18Plus ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-[11px] font-normal shrink-0">بلغ 18 عاماً</span>` : ''}</div></td>
            <td class="num font-normal text-slate-700 whitespace-nowrap">${escapeHtml(o.nationalId || '—')}</td>
            <td class="num font-normal text-slate-700 whitespace-nowrap">${liveAge !== null ? liveAge + ' سنة' : '—'} • ${MAP_GENDER[o.gender] || '—'}</td>
            <td class="font-normal text-slate-800 whitespace-nowrap">${escapeHtml(o.deceasedName || '—')}</td>
            <td class="font-normal text-slate-800"><div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(getOrphanMotherInfo(o).name)}</span>${getOrphanMotherInfo(o).status !== '—' ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] border border-slate-200 bg-slate-100 text-slate-700">${escapeHtml(getOrphanMotherInfo(o).status)}</span>` : ''}</div></td>
            <td class="font-normal text-slate-700">${escapeHtml(o.guardianName || '—')}${o.guardianRel ? ` <span class="text-slate-400 text-[11px]">(${escapeHtml(o.guardianRel)})</span>` : ''}</td>
            <td class="num font-normal text-slate-600 whitespace-nowrap">${escapeHtml(formatMobile(o.mobile))}</td>
            <td class="font-normal whitespace-nowrap"><span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] border ${isSponsored ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}">${escapeHtml(o.sponsorshipStatus || 'غير مكفول')}</span></td>
            <td class="no-print text-center"><button type="button" data-action-menu="orphan" data-id="${o.id}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
          </tr>`;
          }).join('')}</tbody></table></div>`;
      }
      renderPagination('orp-pagination', state.orpPage, totalPages, (p) => { state.orpPage = p; renderOrphans(); });
    }

    function openOrphanDetail(id) {
      const o = (state.orphans || []).find(x => String(x.id) === String(id));
      if (!o) return;
      const liveAge = getOrphanLiveAge(o);
      const decRec = o.deceasedId ? (state.deceased || []).find(d => String(d.id) === String(o.deceasedId)) : null;
      const womRec = o.guardianWomanId ? (state.women || []).find(w => String(w.id) === String(o.guardianWomanId)) : null;
      const famRec = o.formNo ? (state.families || []).find(f => String(f.formNo) === String(o.formNo)) : null;

      document.getElementById('fd-title').textContent = `بطاقة يتيم — ${o.fullName || ''}`;
      document.getElementById('fd-body').innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="text-slate-400">الرقم</div><div class="num text-slate-900 mt-0.5">#${escapeHtml(o.recNo || '—')}</div></div>
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="text-slate-400">الفرع</div><div class="text-slate-900 mt-0.5">${escapeHtml(decodeBranch(o.branch))}</div></div>
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="text-slate-400">رقم الهوية</div><div class="num text-slate-900 mt-0.5">${escapeHtml(o.nationalId || '—')}</div></div>
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="text-slate-400">الميلاد / العمر</div><div class="num text-slate-900 mt-0.5">${escapeHtml(formatDob(o.dob))} (${liveAge !== null ? liveAge + ' سنة' : '—'})</div></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="p-3 rounded-xl border border-rose-200 bg-rose-50/40 space-y-1">
            <div class="text-rose-800 font-medium">بيانات الأب المتوفى</div>
            <div>الاسم: <span class="text-slate-900 font-medium">${escapeHtml(o.deceasedName || '—')}</span></div>
            <div>سبب وتاريخ الوفاة: <span class="num text-slate-700">${escapeHtml(o.deathCause || '—')} • ${escapeHtml(o.deathDate || '—')}</span></div>
            ${decRec ? `<button type="button" data-orp-action="goto-deceased" class="mt-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer">عرض في سجل الشهداء</button>` : ''}
          </div>
          <div class="p-3 rounded-xl border border-teal-200 bg-teal-50/40 space-y-1">
            <div class="text-teal-800 font-medium">بيانات الأم / السيدة المسؤولة</div>
            <div>الاسم: <span class="text-slate-900 font-medium">${escapeHtml(getOrphanMotherInfo(o).name)}</span></div>
            <div>الصفة والحالة: <span class="text-slate-700">${escapeHtml(getOrphanMotherInfo(o).status)}</span></div>
            ${womRec ? `<button type="button" data-orp-action="goto-woman" class="mt-1 px-2.5 py-1 rounded-lg bg-white border border-teal-200 text-teal-700 hover:bg-teal-50 cursor-pointer">عرض في سجل السيدات</button>` : ''}
          </div>
          <div class="p-3 rounded-xl border border-sky-200 bg-sky-50/40 space-y-1">
            <div class="text-sky-800 font-medium">المعيل / الوصي والكفالة</div>
            <div>المعيل: <span class="text-slate-900">${escapeHtml(o.guardianName || '—')}</span> (${escapeHtml(o.guardianRel || '—')})</div>
            <div>جوال التواصل: <span class="num text-slate-900">${escapeHtml(formatMobile(o.mobile))}</span></div>
            <div>المرحلة الدراسية: <span class="text-slate-900">${escapeHtml(o.eduStage || '—')}</span></div>
            <div>الكفالة: <span class="text-slate-900">${escapeHtml(o.sponsorshipStatus || 'غير مكفول')}</span>${o.sponsorName ? ` — ${escapeHtml(o.sponsorName)}` : ''}${o.sponsorshipAmount ? ` (<span class="num">${escapeHtml(o.sponsorshipAmount)}</span>)` : ''}</div>
            <div class="flex flex-wrap gap-1.5 pt-1">
              ${womRec ? `<button type="button" data-orp-action="goto-women" class="px-2.5 py-1 rounded-lg bg-white border border-sky-200 text-sky-700 hover:bg-sky-50 cursor-pointer">سجل الأم (سيدات)</button>` : ''}
              ${famRec ? `<button type="button" data-orp-action="open-family" data-fam-id="${escapeHtml(famRec.id)}" class="px-2.5 py-1 rounded-lg bg-white border border-sky-200 text-sky-700 hover:bg-sky-50 cursor-pointer">ملف الأسرة</button>` : ''}
            </div>
          </div>
        </div>
        ${(o.healthNotes || (liveAge !== null && liveAge >= 18)) ? `
        <div class="p-3 rounded-xl border border-amber-200 bg-amber-50/40 text-xs space-y-1">
          ${liveAge !== null && liveAge >= 18 ? `<div>تنبيه العمر: <span class="text-amber-800">بلغ 18 عاماً</span>${o.adultStatus ? ` — الوضع الحالي: <span class="text-slate-900">${escapeHtml(o.adultStatus)}</span>` : ''}</div>` : ''}
          ${o.healthNotes ? `<div>الحالة الصحية والاحتياجات الخاصة: <span class="text-slate-900">${escapeHtml(o.healthNotes)}</span></div>` : ''}
        </div>` : ''}
        <div class="flex justify-end gap-2 pt-2 no-print">
          <button type="button" data-orp-action="print" data-id="${escapeHtml(o.id)}" class="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs cursor-pointer">طباعة بطاقة يتيم</button>
          <button type="button" data-orp-action="edit" data-id="${escapeHtml(o.id)}" class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs cursor-pointer">تعديل البيانات</button>
        </div>`;
      openModalEl('modal-family-detail');
    }

    function printOrphanCard(id) {
      openOrphanDetail(id);
      setTimeout(() => { window.print(); }, 250);
    }

    function exportOrphansCsv(onlyUnsponsored = false) {
      if (!state.isAdmin) return;
      const priorityWeight = (t) => {
        const s = (t || '').trim();
        if (s === 'يتيم الأبوين') return 0;
        if (s === 'يتيم الأب') return 1;
        return 2;
      };
      const getFamIncome = (formNo) => {
        const fam = (state.families || []).find(f => String(f.formNo) === String(formNo));
        return fam && fam.income !== '' && fam.income !== undefined ? (Number(fam.income) || 0) : 999999;
      };
      let rows = (state.orphans || []).slice();
      if (onlyUnsponsored) rows = rows.filter(o => (o.sponsorshipStatus || 'غير مكفول').trim() !== 'مكفول');
      rows.sort((a, b) => {
        const pw = priorityWeight(a.orphanType) - priorityWeight(b.orphanType);
        if (pw !== 0) return pw;
        return getFamIncome(a.formNo) - getFamIncome(b.formNo);
      });
      const headers = ['الرقم', 'الاستمارة', 'الفرع', 'اسم اليتيم رباعي', 'رقم الهوية', 'تاريخ الميلاد', 'العمر', 'الجنس', 'نوع اليتم', 'الأب/الأم المتوفى', 'سبب الوفاة', 'تاريخ الوفاة', 'اسم المعيل/الوصي', 'صلة المعيل', 'جوال التواصل', 'المرحلة الدراسية', 'حالة الكفالة', 'الجهة الكافلة', 'قيمة الكفالة', 'دخل الأسرة', 'الحالة الصحية', 'الوضع بعد 18'];
      const escCsv = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
      const csvLines = [headers.map(escCsv).join(',')];
      rows.forEach((o, idx) => {
        const famInc = getFamIncome(o.formNo);
        const line = [
          o.recNo || (idx + 1), o.formNo || '', decodeBranch(o.branch), o.fullName || '', o.nationalId || '',
          o.dob || '', getOrphanLiveAge(o) ?? '', MAP_GENDER[o.gender] || '', o.orphanType || 'يتيم الأب',
          o.deceasedName || '', o.deathCause || '', o.deathDate || '', o.guardianName || '', o.guardianRel || '',
          o.mobile || '', o.eduStage || '', o.sponsorshipStatus || 'غير مكفول', o.sponsorName || '',
          o.sponsorshipAmount || '', famInc === 999999 ? '' : famInc, o.healthNotes || '', o.adultStatus || ''
        ];
        csvLines.push(line.map(escCsv).join(','));
      });
      const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = onlyUnsponsored ? 'orphans_unsponsored_priority.csv' : 'orphans_all.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast(`تم تصدير ${rows.length} سجل بصيغة Excel (CSV)`);
    }


    function populateWorkFilter() {
      const syncFilterSelect = (id, mapObj, allLabel) => {
        const el = document.getElementById(id);
        if (!el) return;
        const cur = el.value;
        el.innerHTML = `<option value="">${allLabel}</option>` + Object.entries(mapObj)
          .sort((a, b) => Number(a[0]) - Number(b[0]))
          .map(([k, v]) => `<option value="${escapeHtml(k)}">${escapeHtml(v)}</option>`).join('');
        el.value = cur;
        syncComboboxDisplay(el);
        if (el.parentElement) upgradeSearchableComboboxes(el.parentElement);
      };
      syncFilterSelect('e-level', MAP_EDU_LEVEL, 'كل المستويات');
      syncFilterSelect('h-type', MAP_HOUSING_TYPE, 'كل أنواع السكن');
      const sel = document.getElementById('w-job');
      if (!sel) return;
      const cur = sel.value;
      const entries = Object.entries(state.jobs || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
      sel.innerHTML = '<option value="">كل المهن</option>' +
        entries.map(([k, v]) => `<option value="${escapeHtml(k)}">${escapeHtml(v)}</option>`).join('');
      sel.value = cur;
      syncComboboxDisplay(sel);
      if (sel.parentElement) upgradeSearchableComboboxes(sel.parentElement);
    }

    function renderWork() {
      syncViewButtonsUI();
      const status = document.getElementById('w-status')?.value || '';
      const jobFilter = document.getElementById('w-job')?.value || '';
      const q = normalizeArabic(document.getElementById('w-search')?.value || '');
      const headFormNosInInd = new Set((state.individuals || []).filter(i => Number(i.relation) === 0).map(i => String(i.formNo)));
      let rows = [];
      let workingCount = 0;
      let notWorkingCount = 0;
      state.families.forEach(f => {
        if (headFormNosInInd.has(String(f.formNo))) return;
        const isWorking = Number(f.work) === 1;
        if (status === '1' && !isWorking) return;
        if ((status === '2' || status === '0') && isWorking) return;
        const jCode = String(f.jobCode || '');
        if (jobFilter && jCode !== jobFilter) return;
        const jobText = decodeJob(f.jobCode);
        const branchText = decodeBranch(f.branch);
        const hay = normalizeArabic(`${f.formNo} ${f.nationalId} ${f.head} ${branchText} ${jobText} ${isWorking ? 'يعمل' : 'لا يعمل'} ${f.mobile || ''}`);
        if (q && !hay.includes(q)) return;
        if (isWorking) workingCount++; else notWorkingCount++;
        rows.push({ kind: 'رب أسرة', type: 'family', id: f.id, formNo: f.formNo, nid: f.nationalId, name: f.head, age: calcAgeFromDob(f.dob) ?? '—', isWorking, jobText, extra: f.mobile || '—' });
      });
      state.individuals.forEach(i => {
        const isWorking = Number(i.work) === 1;
        if (status === '1' && !isWorking) return;
        if ((status === '2' || status === '0') && isWorking) return;
        const jCode = String(i.jobCode || '');
        if (jobFilter && jCode !== jobFilter) return;
        const jobText = decodeJob(i.jobCode);
        const specText = decodeSpec(i.specCode);
        const branchText = decodeBranch(i.branch);
        const hay = normalizeArabic(`${i.formNo} ${i.nationalId} ${i.fullName} ${branchText} ${jobText} ${isWorking ? 'يعمل' : 'لا يعمل'} ${specText}`);
        if (q && !hay.includes(q)) return;
        if (isWorking) workingCount++; else notWorkingCount++;
        rows.push({ kind: 'فرد', type: 'individual', id: i.id, formNo: i.formNo, nid: i.nationalId, name: i.fullName, age: i.age || '—', isWorking, jobText, extra: specText || '—' });
      });

      const wCountEl = document.getElementById('w-result-count');
      if (wCountEl) wCountEl.textContent = rows.length;
      const wSummaryEl = document.getElementById('w-summary');
      if (wSummaryEl) {
        wSummaryEl.innerHTML = `
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">إجمالي السجلات المطابقة</span><span class="text-base sm:text-lg font-normal text-slate-900 num shrink-0">${rows.length}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">يعملون</span><span class="text-base sm:text-lg font-normal text-emerald-700 num shrink-0">${workingCount}</span></div>
          <div class="glass rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between gap-2 select-none"><span class="text-xs text-slate-600 font-normal truncate">لا يعملون</span><span class="text-base sm:text-lg font-normal text-rose-700 num shrink-0">${notWorkingCount}</span></div>`;
      }

      const pageSize = getPageSize();
      const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
      if (state.wPage > totalPages) state.wPage = totalPages;
      if (state.wPage < 1) state.wPage = 1;
      const start = (state.wPage - 1) * pageSize;
      const slice = rows.slice(start, start + pageSize);
      const container = document.getElementById('w-container');
      if (!container) return;

      if (!slice.length) {
        container.innerHTML = '<div class="p-8 text-center py-8 text-slate-500">لا توجد سجلات مطابقة لمعايير البحث</div>';
      } else if (state.wView === 'table') {
        container.innerHTML = `<div class="table-wrap"><table>
          <thead><tr><th>استمارة</th><th class="col-name">الاسم</th><th>العمر</th><th>حالة العمل</th><th>المهنة / طبيعة العمل</th><th class="no-print text-center w-14">المزيد</th></tr></thead>
          <tbody>${slice.map(r => `<tr>
            <td class="num font-normal text-blue-700 whitespace-nowrap">${escapeHtml(r.formNo)}</td>
            <td class="font-normal text-slate-900 col-name">${escapeHtml(r.name)}</td>
            <td class="num font-normal whitespace-nowrap">${escapeHtml(r.age)}</td>
            <td class="font-normal text-slate-700 whitespace-nowrap">${r.isWorking ? 'يعمل' : 'لا يعمل'}</td>
            <td class="font-normal text-slate-800 whitespace-nowrap">${escapeHtml(r.jobText)}</td>
            <td class="no-print text-center whitespace-nowrap"><button type="button" data-action-menu="work" data-id="${r.id}" data-target-type="${r.type}" aria-label="خيارات" class="w-7 h-7 inline-flex items-center justify-center rounded-lg hover:bg-slate-200/70 text-slate-500 font-normal text-base leading-none cursor-pointer">⋮</button></td>
          </tr>`).join('')}</tbody></table></div>`;
      } else {
        container.innerHTML = `<div class="p-2 sm:p-3 space-y-1.5">${slice.map(r => `
          <div class="compact-family-card select-none">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <span class="num text-sky-700 font-normal shrink-0 text-[13px]">#${escapeHtml(r.formNo)}</span>
                <h3 class="text-[14px] sm:text-[15.5px] font-normal text-slate-900 truncate" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</h3>
                <span class="text-[12.5px] sm:text-[13px] ${r.isWorking ? 'text-emerald-700' : 'text-rose-700'} font-normal shrink-0">(${r.isWorking ? 'يعمل' : 'لا يعمل'})</span>
              </div>
              <button type="button" data-action-menu="work" data-id="${r.id}" data-target-type="${r.type}" aria-label="خيارات" class="w-8 h-8 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-lg leading-none no-print cursor-pointer shrink-0">⋮</button>
            </div>
            <div class="flex items-center gap-2 text-[12.5px] sm:text-[13px] font-normal text-slate-500 pt-1 mt-1 border-t border-slate-100 overflow-hidden">
              <span class="inline-flex items-center gap-0.5 shrink-0 ${r.type === 'family' ? 'text-amber-700' : 'text-sky-700'}"><span>${escapeHtml(r.kind)}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 truncate flex-1 text-slate-700"><span class="text-slate-400 shrink-0">المهنة:</span><span class="truncate">${escapeHtml(r.jobText)}</span></span>
              <span class="text-slate-300 shrink-0">•</span>
              <span class="inline-flex items-center gap-0.5 num shrink-0 text-slate-600"><span class="text-slate-400">العمر:</span><span>${escapeHtml(r.age)}</span></span>
            </div>
          </div>`).join('')}</div>`;
      }
      renderPagination('w-pagination', state.wPage, totalPages, (p) => { state.wPage = p; renderWork(); });
    }

    function renderPagination(elId, current, total, onPage) {
      const el = document.getElementById(elId);
      if (!el) return;
      cleanupModalComboboxes(el, false);
      const size = state.pageSize || 20;

      const sizeButtonsHtml = `
        <div class="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
          <span class="text-[11px] text-slate-500 px-1">لكل صفحة:</span>
          <button type="button" class="btn-pg-size px-2 py-0.5 rounded text-xs transition cursor-pointer ${size === 20 ? 'bg-sky-600 text-white font-medium shadow-xs' : 'text-slate-600 hover:text-slate-900'}" data-size="20">20</button>
          <button type="button" class="btn-pg-size px-2 py-0.5 rounded text-xs transition cursor-pointer ${size === 30 ? 'bg-sky-600 text-white font-medium shadow-xs' : 'text-slate-600 hover:text-slate-900'}" data-size="30">30</button>
          <button type="button" class="btn-pg-size px-2 py-0.5 rounded text-xs transition cursor-pointer ${size === 50 ? 'bg-sky-600 text-white font-medium shadow-xs' : 'text-slate-600 hover:text-slate-900'}" data-size="50">50</button>
        </div>
      `;

      if (total <= 1) {
        el.innerHTML = `
          <div class="w-full flex items-center justify-between gap-2 flex-wrap py-1 text-xs text-slate-500 font-normal">
            <span>عرض جميع السجلات المطابقة (${size} سجلاً كحد أقصى بالصفحة)</span>
            ${sizeButtonsHtml}
          </div>`;
        el.querySelectorAll('.btn-pg-size').forEach(b => {
          b.onclick = () => {
            const newSize = Number(b.dataset.size);
            if (newSize && state.pageSize !== newSize) {
              state.pageSize = newSize;
              renderActiveTabOnly();
            }
          };
        });
        return;
      }

      const opts = Array.from({ length: total }, (_, idx) => `<option value="${idx + 1}" ${idx + 1 === current ? 'selected' : ''}>صفحة ${idx + 1} من ${total}</option>`).join('');
      el.innerHTML = `
        <div class="text-xs text-slate-600 flex items-center gap-2 flex-wrap">
          <span>صفحة <span class="num text-slate-900 font-semibold">${current}</span> من <span class="num text-slate-900 font-semibold">${total}</span></span>
          <span class="text-slate-300">|</span>
          <span>${size} سجلاً بالصفحة</span>
          ${sizeButtonsHtml}
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <button type="button" ${current <= 1 ? 'disabled' : ''} data-pg="${current - 1}"
            class="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-xs sm:text-sm text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition flex items-center gap-1 cursor-pointer">
            <span>←</span><span>السابق</span>
          </button>
          <select data-no-custom="1" class="pg-select px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs num shadow-xs cursor-pointer">${opts}</select>
          <button type="button" ${current >= total ? 'disabled' : ''} data-pg="${current + 1}"
            class="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-xs sm:text-sm text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition flex items-center gap-1 cursor-pointer">
            <span>التالي</span><span>→</span>
          </button>
        </div>`;

      el.querySelectorAll('button[data-pg]').forEach(b => { b.onclick = () => onPage(Number(b.dataset.pg)); });
      const sel = el.querySelector('.pg-select');
      if (sel) sel.onchange = () => onPage(Number(sel.value));
      el.querySelectorAll('.btn-pg-size').forEach(b => {
        b.onclick = () => {
          const newSize = Number(b.dataset.size);
          if (newSize && state.pageSize !== newSize) {
            state.pageSize = newSize;
            renderActiveTabOnly();
          }
        };
      });
    }

    function openFamilyDetail(id) {
      const f = state.families.find(x => String(x.id) === String(id));
      if (!f) return;
      const allFamMembers = state.individuals.filter(i => String(i.formNo) === String(f.formNo));

      // إزالة التكرار لنفس الشخص (نفس رقم الهوية أو نفس الاسم رباعي) لضمان ظهور رب الأسرة وكل فرد مرة واحدة فقط
      const seenNids = new Set();
      const seenNames = new Set();
      const dedupedMembers = [];

      // نضع رب الأسرة أولاً لضمان اعتماده وعدم حذفه لصالح أي سجل مكرر
      const sortedRaw = [...allFamMembers].sort((a, b) => {
        const aHead = isHeadIndividualOfFamily(a, f) ? 0 : 1;
        const bHead = isHeadIndividualOfFamily(b, f) ? 0 : 1;
        return aHead - bHead;
      });

      sortedRaw.forEach(i => {
        const nid = toEnglishDigits(i.nationalId || '').trim();
        const normName = normalizeCompoundName(i.fullName || i.name || '');
        if (nid && nid.length === 9) {
          if (seenNids.has(nid)) return;
          seenNids.add(nid);
        }
        if (normName) {
          if (seenNames.has(normName)) return;
          seenNames.add(normName);
        }
        dedupedMembers.push(i);
      });

      const headInd = dedupedMembers.find(i => isHeadIndividualOfFamily(i, f));
      const members = sortMembersByAgeDesc(dedupedMembers.filter(i => Number(i.isAbroad) !== 1));
      const abroadInds = sortMembersByAgeDesc(dedupedMembers.filter(i => Number(i.isAbroad) === 1));
      const residentChildrenCount = members.filter(m => { const r = getRelationRole(m.relation); return r.isChild || r.isGrandchild; }).length;
      const residentUnder18Count = members.filter(m => { const r = getRelationRole(m.relation); const a = getOrphanLiveAge(m); return !r.isHead && !r.isSpouse && a !== null && a < 18; }).length;
      const familyOrphansCount = (state.orphans || []).filter(o => String(o.formNo || '') === String(f.formNo || '')).length;
      document.getElementById('fd-title').textContent = `ملف الأسرة — استمارة رقم ${f.formNo}`;
      document.getElementById('fd-body').innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs sm:text-sm">
          <div><span class="text-slate-500">رب الأسرة:</span> <span class="flex items-center gap-1.5 flex-wrap text-slate-900"><span>${escapeHtml(f.head)}</span>${getInjuredBadgeHtml(headInd)}</span></div>
          <div><span class="text-slate-500">الفرع:</span> <span class="block text-sky-800">${escapeHtml(decodeBranch(f.branch))}</span></div>
          <div><span class="text-slate-500">تاريخ الميلاد:</span> <span class="block num">${escapeHtml(formatDob(f.dob))}</span></div>
          <div><span class="text-slate-500">رقم الهوية:</span> <span class="block num">${escapeHtml(f.nationalId || '—')}</span></div>
          <div><span class="text-slate-500">الجوال:</span> <span class="block num">${escapeHtml(formatMobile(f.mobile))}</span></div>
          <div><span class="text-slate-500">صاحب المبنى:</span> <span class="block">${escapeHtml(f.owner || '—')}</span></div>
          <div><span class="text-slate-500">الحي والعنوان:</span> <span class="block">${escapeHtml(f.neighborhood)} — ${escapeHtml(f.address)}</span></div>
          <div><span class="text-slate-500">الدخل الشهري:</span> <span class="block num text-emerald-700">${f.income || 0} ₪</span></div>
          <div><span class="text-slate-500">السكن:</span> <span class="block">${MAP_HOUSING_TYPE[f.housingType] || '—'} (${MAP_TENURE[f.tenure] || '—'}) - ${MAP_HOUSING_COND[f.housingCondition] || '—'}</span></div>
          <div><span class="text-slate-500">المهنة والعمل:</span> <span class="block">${decodeJob(f.jobCode)} (${Number(f.work) === 1 ? 'يعمل' : 'لا يعمل'})</span></div>
          <div><span class="text-slate-500">المساعدات:</span> <span class="block">${Number(f.aid) === 1 ? (MAP_AID_TYPE[f.aidType] || 'نعم') : 'لا يتلقى'}</span></div>
        </div>
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h4 class="text-slate-800">أفراد الأسرة المسجلون (<span class="num">${members.length}</span>)</h4>
          </div>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 mb-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <span>إجمالي الأبناء المقيمين: <span class="num text-slate-900">${residentChildrenCount}</span></span>
            <span class="text-slate-300">|</span>
            <span>الأبناء دون 18 عاماً: <span class="num text-sky-700">${residentUnder18Count}</span></span>
            <span class="text-slate-300">|</span>
            <span>المسجلون في قائمة الأيتام: <span class="num text-teal-700">${familyOrphansCount}</span></span>
          </div>
          <div class="table-wrap border border-slate-200 rounded-xl overflow-hidden">
            <table>
              <thead><tr><th>الاسم</th><th>الهوية</th><th>العلاقة</th><th>الجنس</th><th>الحالة الاجتماعية</th><th>تاريخ الميلاد</th><th>العمر</th><th>التعليم</th><th>الصعوبة / الحالة</th></tr></thead>
              <tbody>${members.length ? members.map(m => `<tr>
                  <td><div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(m.fullName)}</span>${getInjuredBadgeHtml(m)}</div></td>
                  <td class="num">${escapeHtml(m.nationalId || '—')}</td>
                  <td>${MAP_REL[m.relation] || '—'}</td>
                  <td>${MAP_GENDER[m.gender] || '—'}</td>
                  <td>${escapeHtml(decodeMarital(m.marital))}</td>
                  <td class="num whitespace-nowrap">${escapeHtml(formatDob(m.dob))}</td>
                  <td class="num">${m.age}</td>
                  <td>${MAP_EDU_LEVEL[m.eduLevel] || '—'}</td>
                  <td style="white-space: normal; min-width: 180px;">${Number(m.hasDiff) === 1 ? escapeHtml(decodeDiff(m.hasDiff, m.diffType, m.diffOther)) : '—'}</td>
                </tr>`).join('') : '<tr><td colspan="9" class="text-center text-slate-400">لا يوجد أفراد مرتبطون بهذه الاستمارة</td></tr>'}</tbody>
            </table>
          </div>
        </div>
        ${abroadInds.length ? `
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <h4 class="text-indigo-800">أفراد الأسرة المقيمون خارج البلاد (<span class="num">${abroadInds.length}</span>)</h4>
          </div>
          <div class="table-wrap border border-indigo-200 rounded-xl overflow-hidden">
            <table>
              <thead><tr><th>الاسم</th><th>رقم الهوية</th><th>العلاقة</th><th>الجنس</th><th>البلد</th></tr></thead>
              <tbody>${abroadInds.map(m => `<tr>
                <td class="text-indigo-900"><div class="flex items-center gap-1.5 flex-wrap"><span>${escapeHtml(m.fullName)}</span>${getInjuredBadgeHtml(m)}</div></td>
                <td class="num">${escapeHtml(m.nationalId || '—')}</td>
                <td>${MAP_REL[m.relation] || '—'}</td>
                <td>${MAP_GENDER[m.gender] || '—'}</td>
                <td class="text-indigo-700">${escapeHtml(m.abroadCountry || 'غير محدد')}</td>
              </tr>`).join('')}</tbody>
            </table>
          </div>
        </div>` : ''}`;
      openModalEl('modal-family-detail');
    }
    function renderActiveTabOnly() {
      const t = state.activeTab;
      if (t === 'dashboard') renderDashboard();
      else if (t === 'families') renderFamilies();
      else if (t === 'individuals') renderIndividuals();
      else if (t === 'special') renderSpecial();
      else if (t === 'education') renderEducation();
      else if (t === 'housing') renderHousing();
      else if (t === 'work') renderWork();
      else if (t === 'women') renderWomen();
      else if (t === 'deceased') renderDeceased();
      else if (t === 'orphans') renderOrphans();
      else if (t === 'injured') renderInjured();
      else if (t === 'prisoners') renderPrisoners();
      else if (t === 'abroad') renderAbroad();
      else if (t === 'approvals' && state.isAdmin) renderApprovals();
    }

    function refreshAll() {
      populateDropdowns();
      populateWorkFilter();
      renderActiveTabOnly();
    }

    function bindEvents() {
      document.getElementById('btn-theme-toggle')?.addEventListener('click', cycleTheme);
      document.getElementById('btn-drawer-theme-toggle')?.addEventListener('click', cycleTheme);

      document.querySelectorAll('#desktop-tabs-nav .tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });

      document.getElementById('jh-menu-items')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-nav-target]');
        if (btn) switchTab(btn.dataset.navTarget);
      });

      // 5-Tap Secret Admin Entry on Title or JH Logo
      let secretTapCount = 0;
      let secretTapTimer = null;
      function registerSecretTap(fromJhLogo = false) {
        secretTapCount++;
        if (secretTapTimer) clearTimeout(secretTapTimer);
        secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 2000);
        if (secretTapCount >= 5) {
          secretTapCount = 0;
          clearTimeout(secretTapTimer);
          if (fromJhLogo) closeJhMenu();
          if (state.isAdmin) {
            showToast('أنت بالفعل في وضع المدير');
          } else {
            document.getElementById('pinErrorMsg').classList.add('hidden');
            document.getElementById('pinForm').reset();
            openModalEl('modal-pin');
            setTimeout(() => document.getElementById('adminPinInput')?.focus(), 80);
          }
        }
      }

            // Unified Navigation Menu Listeners
      document.getElementById('btn-close-jh-menu')?.addEventListener('click', closeJhMenu);
      document.getElementById('jh-nav-menu-modal')?.addEventListener('click', (e) => {
        if (!e.target.closest('#jh-nav-menu-panel')) closeJhMenu();
      });
      document.querySelectorAll('.menu-nav-btn[data-nav-target]').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.navTarget));
      });
      document.getElementById('btn-menu-app-icon')?.addEventListener('click', () => {
        closeJhMenu();
        openAppIconModal();
      });
      document.getElementById('btn-close-app-icon')?.addEventListener('click', closeAppIconModal);
      document.getElementById('btn-app-icon-cancel')?.addEventListener('click', closeAppIconModal);
      document.getElementById('btn-app-icon-choose')?.addEventListener('click', () => {
        document.getElementById('app-icon-file-input')?.click();
      });
      document.getElementById('app-icon-file-input')?.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) processAppIconFile(file);
      });
      document.getElementById('btn-app-icon-save')?.addEventListener('click', saveAppIconChoice);
      document.getElementById('btn-app-icon-reset')?.addEventListener('click', resetAppIconChoice);
      document.getElementById('btn-menu-welcome-action')?.addEventListener('click', () => {
        closeJhMenu();
        openWelcomeModal();
      });
      document.getElementById('btn-menu-theme-toggle')?.addEventListener('click', cycleTheme);
      document.getElementById('btn-menu-print-action')?.addEventListener('click', () => {
        closeJhMenu();
        if (state.activeTab === 'dashboard' || state.activeTab === 'approvals') {
          window.print();
        } else {
          const cntEl = document.getElementById('print-scope-count');
          if (cntEl) cntEl.textContent = String(getActiveTabFilteredCount());
          openModalEl('modal-print-scope');
        }
      });
      document.getElementById('btn-menu-login-admin')?.addEventListener('click', () => {
        closeJhMenu();
        document.getElementById('pinErrorMsg')?.classList.add('hidden');
        document.getElementById('pinForm')?.reset();
        openModalEl('modal-pin');
        setTimeout(() => document.getElementById('adminPinInput')?.focus(), 80);
      });

      document.getElementById('headerBrandTitle')?.addEventListener('click', () => registerSecretTap(false));
      document.getElementById('btn-jh-logo')?.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissOnboarding();
        toggleJhMenu();
        registerSecretTap(true);
      });
      // Mobile Bottom Navigation Tabs Click
      document.querySelectorAll('#mobileBottomNav [data-bottom-tab]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeJhMenu();
          const targetTab = btn.dataset.bottomTab;
          if (targetTab) switchTab(targetTab);
        });
      });

      // Mobile Bottom Navigation "More" (المزيد) Button -> Opens Unified Main Navigation Modal
      const handleBottomNavMore = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dismissOnboarding();
        toggleJhMenu();
      };
      document.getElementById('btn-bottom-nav-more')?.addEventListener('click', handleBottomNavMore);
      document.getElementById('btn-mobile-more-menu')?.addEventListener('click', handleBottomNavMore);

      // Legacy Mobile More modal fallback (if present in DOM)
      document.getElementById('btn-close-mobile-more')?.addEventListener('click', () => closeModalEl('mobileMoreMenuModal'));
      document.getElementById('mobileMoreMenuModal')?.addEventListener('click', (e) => {
        if (!e.target.closest('#mobileMoreMenuPanel')) closeModalEl('mobileMoreMenuModal');
      });
      document.querySelectorAll('#mobileMoreMenuModal [data-more-tab]').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.moreTab));
      });
      document.getElementById('btn-close-jh-menu')?.addEventListener('click', (e) => {
        e.stopPropagation();
        closeJhMenu();
      });
      document.getElementById('jh-nav-menu-modal')?.addEventListener('click', (e) => {
        if (!e.target.closest('#jh-nav-menu-panel')) closeJhMenu();
      });

      // PIN Modal Events (Server-side verification)
      document.getElementById('btn-pin-close')?.addEventListener('click', () => closeModalEl('modal-pin'));
      document.getElementById('btn-pin-cancel')?.addEventListener('click', () => closeModalEl('modal-pin'));
      document.getElementById('pinForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pin = document.getElementById('adminPinInput').value.trim();
        const errEl = document.getElementById('pinErrorMsg');
        const submitBtn = document.getElementById('btn-pin-submit');
        errEl.classList.add('hidden');
        if (!pin) return;

        const url = getGasUrl();
        if (!url) {
          errEl.textContent = 'يرجى ضبط رابط Google Apps Script في الكود للتحقق من الرقم السري عبر السيرفر.';
          errEl.classList.remove('hidden');
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = 'جارٍ التحقق...';
        try {
          const resp = await callGasPost({ action: 'verify_pin', pin });
          if (resp && resp.ok && resp.isAdmin && resp.token) {
            state.isAdmin = true;
            state.adminToken = String(resp.token);
            saveAdminSession(resp.token, resp.expiresAt);
            if (Array.isArray(resp.pendingEdits)) state.pendingEdits = resp.pendingEdits;
            if (resp.welcomeSettings) state.welcomeSettings = resp.welcomeSettings;
            closeModalEl('modal-pin');
            updateRoleUI();
            await syncFromCloud(false);
            refreshAll();
            showToast('تم تفعيل وضع المدير بنجاح');
          } else {
            errEl.textContent = (resp && resp.error) ? resp.error : 'الرقم السري غير صحيح';
            errEl.classList.remove('hidden');
          }
        } catch (err) {
          errEl.textContent = 'تعذر الاتصال بالسيرفر للتحقق من الرقم السري.';
          errEl.classList.remove('hidden');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'تحقق ودخول';
        }
      });

      // Exit Admin Mode
      document.getElementById('btn-exit-admin')?.addEventListener('click', async () => {
        clearAdminSession();
        closeJhMenu();
        updateRoleUI();
        await syncFromCloud(false);
        refreshAll();
        showToast('تم الخروج من وضع المدير والعودة لوضع المستخدم');
      });

      // Normal User Cloud Sync Button
      document.getElementById('btn-user-cloud-sync')?.addEventListener('click', async () => {
        closeJhMenu();
        await syncFromCloud(true);
      });

      // Admin Sync Modal Triggers
      document.getElementById('btn-menu-open-sync')?.addEventListener('click', () => {
        if (!state.isAdmin) return;
        closeJhMenu();
        document.getElementById('ms-fam-count').textContent = state.families.length;
        document.getElementById('ms-ind-count').textContent = state.individuals.length;
        const cpMsg = document.getElementById('changePinMsg');
        if (cpMsg) cpMsg.classList.add('hidden');
        document.getElementById('changePinForm')?.reset();
        openModalEl('modal-sync');
      });

      document.getElementById('changePinForm')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (!state.isAdmin) return;
        const curPin = toEnglishDigits(document.getElementById('curPinInput').value).trim();
        const newPin = toEnglishDigits(document.getElementById('newPinInput').value).trim();
        const confPin = toEnglishDigits(document.getElementById('confirmPinInput').value).trim();
        const msgEl = document.getElementById('changePinMsg');
        const btn = document.getElementById('btn-change-pin-submit');
        msgEl.className = 'p-2 rounded-xl text-xs bg-rose-50 text-rose-700 border border-rose-200';
        if (!curPin || !newPin || newPin.length < 4) {
          msgEl.textContent = 'يجب أن يتكون الرقم السري الجديد من 4 خانات على الأقل.';
          msgEl.classList.remove('hidden');
          return;
        }
        if (newPin !== confPin) {
          msgEl.textContent = 'الرقم السري الجديد وتأكيده غير متطابقين.';
          msgEl.classList.remove('hidden');
          return;
        }
        btn.disabled = true;
        btn.textContent = 'جارٍ الحفظ...';
        try {
          const resp = await callGasPost({ action: 'change_pin', token: state.adminToken, currentPin: curPin, newPin });
          if (resp && resp.ok) {
            msgEl.className = 'p-2 rounded-xl text-xs bg-emerald-50 text-emerald-700 border border-emerald-200';
            msgEl.textContent = 'تم تغيير الرقم السري للمدير بنجاح.';
            msgEl.classList.remove('hidden');
            document.getElementById('changePinForm').reset();
            showToast('تم تغيير الرقم السري بنجاح');
          } else {
            msgEl.textContent = resp?.error || 'تعذر تغيير الرقم السري';
            msgEl.classList.remove('hidden');
          }
        } catch (err) {
          msgEl.textContent = 'تعذر الاتصال بالسيرفر لتغيير الرقم السري.';
          msgEl.classList.remove('hidden');
        } finally {
          btn.disabled = false;
          btn.textContent = 'حفظ الرقم السري الجديد';
        }
      });

      document.getElementById('ms-cloud-sync-btn')?.addEventListener('click', async (ev) => {
        const btn = ev.currentTarget;
        const origText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'جاري التحديث...';
        try {
          await syncFromCloud(true);
          document.getElementById('ms-fam-count').textContent = state.families.length;
          document.getElementById('ms-ind-count').textContent = state.individuals.length;
          closeModalEl('modal-sync');
        } finally {
          btn.disabled = false;
          btn.textContent = origText;
        }
      });

      // Restore Master JSON from Google Drive (Admin Only)
      document.getElementById('ms-restore-master-btn')?.addEventListener('click', async () => {
        if (!state.isAdmin) return;
        const ok = await askConfirm('استعادة البيانات الأساسية (master.json)', 'سيتم مسح جميع أوراق Google Sheet الحية وإعادة تعبئتها بالكامل من ملف master.json المحفوظ على Google Drive. هل تريد المتابعة؟');
        if (!ok) return;
        if (!getGasUrl() || !navigator.onLine) {
          showToast('يتطلب استعادة البيانات الأساسية اتصالاً بالإنترنت ورابط Apps Script');
          return;
        }
        try {
          showToast('جاري استعادة البيانات الأساسية من Google Drive...');
          const resp = await callGasPost({ action: 'restore_master', token: state.adminToken });
          if (resp && resp.ok && resp.restored) {
            applyLoadedData(resp.restored);
            await saveStateToStorage();
            refreshAll();
            closeModalEl('modal-sync');
            showToast('تمت استعادة البيانات الأساسية من master.json بنجاح');
          } else {
            showToast(resp?.error || 'تعذر استعادة البيانات الأساسية');
          }
        } catch (err) {
          showToast('حدث خطأ أثناء الاتصال بوسيط Google Apps Script');
        }
      });

      // Approvals Screen Events
      document.getElementById('btn-goto-approvals')?.addEventListener('click', () => switchTab('approvals'));
      document.getElementById('approvalsStatusFilter')?.addEventListener('change', renderApprovals);
      document.getElementById('btn-refresh-approvals')?.addEventListener('click', () => syncFromCloud(true));
      document.getElementById('approvalsListContainer')?.addEventListener('click', (e) => {
        const togBtn = e.target.closest('[data-toggle-unchanged]');
        if (togBtn) {
          const card = togBtn.closest('.req-card');
          if (card) {
            const rows = card.querySelectorAll('.unchanged-row');
            const isHidden = rows.length && rows[0].classList.contains('hidden');
            rows.forEach(r => r.classList.toggle('hidden', !isHidden));
            togBtn.innerHTML = isHidden
              ? 'إخفاء الحقول غير المتغيرة'
              : `عرض باقي الحقول غير المتغيرة (<span class="num">${rows.length}</span>)`;
          }
          return;
        }
        const btn = e.target.closest('[data-req-action]');
        if (!btn) return;
        const reqId = btn.dataset.reqId;
        if (btn.dataset.reqAction === 'approve') approveRequest(reqId);
        else if (btn.dataset.reqAction === 'reject') rejectRequest(reqId);
      });

      // Welcome Modal Events
      document.getElementById('btn-open-welcome-manual')?.addEventListener('click', () => openWelcomeModal());
      document.getElementById('btn-welcome-close')?.addEventListener('click', () => closeModalEl('welcomeModal'));
      document.getElementById('btn-welcome-close-x')?.addEventListener('click', () => closeModalEl('welcomeModal'));
      document.getElementById('btn-admin-welcome-preview')?.addEventListener('click', () => {
        const msg = document.getElementById('adminWelcomeTextarea')?.value.trim() || 'لا يوجد نص مدخل للمعاينة.';
        openWelcomeModal(msg);
      });
      document.getElementById('btn-admin-welcome-save')?.addEventListener('click', async () => {
        if (!state.isAdmin) return;
        const enabled = Boolean(document.getElementById('adminWelcomeToggle')?.checked);
        const message = document.getElementById('adminWelcomeTextarea')?.value.trim() || '';
        state.welcomeSettings = { enabled, message };
        await saveStateToStorage();
        syncWelcomeControlsUI();
        if (getGasUrl() && navigator.onLine) {
          try {
            const resp = await callGasPost({ action: 'save_welcome_msg', token: state.adminToken, enabled, message });
            if (resp && resp.ok) showToast('تم حفظ ونشر رسالة الترحيب في Google Sheet');
            else showToast(resp?.error || 'تم الحفظ محلياً فقط');
          } catch(e) {
            showToast('تم الحفظ محلياً (تعذر الوصول للسحابة)');
          }
        } else {
          showToast('تم حفظ إعدادات رسالة الترحيب محلياً');
        }
      });

      document.getElementById('btn-onboarding-dismiss')?.addEventListener('click', (e) => { e.stopPropagation(); dismissOnboarding(); });

      let lastWindowWidth = window.innerWidth;
      let lastIsMobile = lastWindowWidth < 768;
      window.addEventListener('resize', () => {
        const curWidth = window.innerWidth;
        if (curWidth === lastWindowWidth) return;
        lastWindowWidth = curWidth;
        const isMob = curWidth < 768;
        if (isMob !== lastIsMobile) {
          lastIsMobile = isMob;
          const targetView = isMob ? 'cards' : 'table';
          state.fView = targetView; state.iView = targetView; state.sView = targetView;
          state.eView = targetView; state.wView = targetView; state.womView = targetView;
          state.hView = targetView; state.aView = targetView; state.decView = targetView; state.injView = targetView; state.prisView = targetView; state.orpView = targetView;
          syncViewButtonsUI();
          refreshAll();
        }
      });

      document.getElementById('f-search')?.addEventListener('input', debounce(() => { state.fPage = 1; renderFamilies(); }, 300));
      document.getElementById('f-branch')?.addEventListener('change', () => { state.fPage = 1; renderFamilies(); });
      document.getElementById('f-view-table')?.addEventListener('click', () => { state.fView = 'table'; renderFamilies(); });
      document.getElementById('f-view-cards')?.addEventListener('click', () => { state.fView = 'cards'; renderFamilies(); });

      document.getElementById('i-search')?.addEventListener('input', debounce(() => { state.iPage = 1; renderIndividuals(); }, 300));
      document.getElementById('i-branch')?.addEventListener('change', () => { state.iPage = 1; renderIndividuals(); });
      // Robust Individuals view toggle listeners
      const btnITable = document.getElementById('i-view-table');
      const btnICards = document.getElementById('i-view-cards');
      if (btnITable) {
        btnITable.onclick = (e) => {
          e.preventDefault();
          state.iView = 'table';
          syncViewButtonsUI();
          renderIndividuals();
        };
      }
      if (btnICards) {
        btnICards.onclick = (e) => {
          e.preventDefault();
          state.iView = 'cards';
          syncViewButtonsUI();
          renderIndividuals();
        };
      }

      document.getElementById('s-view-table')?.addEventListener('click', () => { state.sView = 'table'; renderSpecial(); });
      document.getElementById('s-view-cards')?.addEventListener('click', () => { state.sView = 'cards'; renderSpecial(); });
      document.getElementById('e-view-table')?.addEventListener('click', () => { state.eView = 'table'; renderEducation(); });
      document.getElementById('e-view-cards')?.addEventListener('click', () => { state.eView = 'cards'; renderEducation(); });
      document.getElementById('w-view-table')?.addEventListener('click', () => { state.wView = 'table'; renderWork(); });
      document.getElementById('w-view-cards')?.addEventListener('click', () => { state.wView = 'cards'; renderWork(); });
      document.getElementById('wom-view-table')?.addEventListener('click', () => { state.womView = 'table'; renderWomen(); });
      document.getElementById('wom-view-cards')?.addEventListener('click', () => { state.womView = 'cards'; renderWomen(); });
      document.getElementById('wom-container')?.addEventListener('click', (e) => {
        const badge = e.target.closest('[data-view-woman-orphans]');
        if (!badge) return;
        e.stopPropagation();
        openWomanOrphans(badge.dataset.viewWomanOrphans, badge.dataset.womanName);
      });
      document.getElementById('h-view-table')?.addEventListener('click', () => { state.hView = 'table'; renderHousing(); });
      document.getElementById('h-view-cards')?.addEventListener('click', () => { state.hView = 'cards'; renderHousing(); });
      document.getElementById('a-view-table')?.addEventListener('click', () => { state.aView = 'table'; renderAbroad(); });
      document.getElementById('a-view-cards')?.addEventListener('click', () => { state.aView = 'cards'; renderAbroad(); });
      document.getElementById('dec-view-table')?.addEventListener('click', () => { state.decView = 'table'; renderDeceased(); });
      document.getElementById('dec-view-cards')?.addEventListener('click', () => { state.decView = 'cards'; renderDeceased(); });
      document.getElementById('inj-view-table')?.addEventListener('click', () => { state.injView = 'table'; renderInjured(); });
      document.getElementById('inj-view-cards')?.addEventListener('click', () => { state.injView = 'cards'; renderInjured(); });
      document.getElementById('pris-view-table')?.addEventListener('click', () => { state.prisView = 'table'; renderPrisoners(); });
      document.getElementById('pris-view-cards')?.addEventListener('click', () => { state.prisView = 'cards'; renderPrisoners(); });
      document.getElementById('orp-view-table')?.addEventListener('click', () => { state.orpView = 'table'; renderOrphans(); });
      document.getElementById('orp-view-cards')?.addEventListener('click', () => { state.orpView = 'cards'; renderOrphans(); });
      document.getElementById('orp-search')?.addEventListener('input', debounce(() => { state.orpPage = 1; renderOrphans(); }, 300));
      document.getElementById('orp-branch')?.addEventListener('change', () => { state.orpPage = 1; renderOrphans(); });
      document.getElementById('orp-sponsorship')?.addEventListener('change', () => { state.orpPage = 1; renderOrphans(); });
      document.getElementById('orp-age-filter')?.addEventListener('change', () => { state.orpPage = 1; renderOrphans(); });
      document.getElementById('orp-woman-filter-bar')?.addEventListener('click', (e) => {
        if (e.target.closest('[data-action="clear-orp-woman-filter"]')) {
          state.orpWomanFilter = null; state.orpPage = 1; renderOrphans();
        }
      });
      document.getElementById('btn-add-orphan')?.addEventListener('click', () => openEntityForm('orphan'));
      document.getElementById('btn-import-orphans')?.addEventListener('click', runAutoImportOrphans);
      // New CSV Exporters with UTF-8 BOM
      document.getElementById('btn-export-families-csv')?.addEventListener('click', exportCurrentFamiliesCsv);
      document.getElementById('btn-export-individuals-csv')?.addEventListener('click', exportCurrentIndividualsCsv);
      document.getElementById('btn-export-orphans-csv')?.addEventListener('click', exportCurrentOrphansCsv);
      document.getElementById('btn-export-injured-csv')?.addEventListener('click', exportCurrentInjuredCsv);
      document.getElementById('btn-export-deceased-csv')?.addEventListener('click', exportCurrentDeceasedCsv);
      document.getElementById('btn-export-women-csv')?.addEventListener('click', exportCurrentWomenCsv);

      document.getElementById('btn-export-orphans-all')?.addEventListener('click', () => exportOrphansCsv(false));
      document.getElementById('btn-admin-export-excel')?.addEventListener('click', handleAdminExportExcel);
      document.getElementById('btn-export-orphans-unsponsored')?.addEventListener('click', () => exportOrphansCsv(true));

      document.getElementById('a-search')?.addEventListener('input', debounce(() => { state.aPage = 1; renderAbroad(); }, 300));
      document.getElementById('a-country')?.addEventListener('change', () => { state.aPage = 1; renderAbroad(); });
      document.getElementById('a-link-filter')?.addEventListener('change', () => { state.aPage = 1; renderAbroad(); });
      document.getElementById('a-summary')?.addEventListener('click', (e) => {
        const card = e.target.closest('[data-a-filter]');
        if (!card) return;
        const sel = document.getElementById('a-link-filter');
        if (sel) { sel.value = card.dataset.aFilter; syncComboboxDisplay(sel); }
        state.aPage = 1; renderAbroad();
      });

      document.getElementById('s-search')?.addEventListener('input', debounce(() => { state.sPage = 1; renderSpecial(); }, 300));
      document.getElementById('s-type')?.addEventListener('change', () => { state.sPage = 1; renderSpecial(); });
      document.getElementById('e-search')?.addEventListener('input', debounce(() => { state.ePage = 1; renderEducation(); }, 300));
      document.getElementById('e-level')?.addEventListener('change', () => { state.ePage = 1; renderEducation(); });
      document.getElementById('h-search')?.addEventListener('input', debounce(() => { state.hPage = 1; renderHousing(); }, 300));
      document.getElementById('h-type')?.addEventListener('change', () => { state.hPage = 1; renderHousing(); });
      document.getElementById('w-search')?.addEventListener('input', debounce(() => { state.wPage = 1; renderWork(); }, 300));
      document.getElementById('w-status')?.addEventListener('change', () => { state.wPage = 1; renderWork(); });
      document.getElementById('w-job')?.addEventListener('change', () => { state.wPage = 1; renderWork(); });
      document.getElementById('wom-search')?.addEventListener('input', debounce(() => { state.womPage = 1; renderWomen(); }, 300));
      document.getElementById('wom-status')?.addEventListener('change', () => { state.womPage = 1; renderWomen(); });
      document.getElementById('dec-search')?.addEventListener('input', debounce(() => { state.decPage = 1; renderDeceased(); }, 300));
      document.getElementById('dec-status')?.addEventListener('change', () => { state.decPage = 1; renderDeceased(); });
      document.getElementById('inj-search')?.addEventListener('input', debounce(() => { state.injPage = 1; renderInjured(); }, 300));
      document.getElementById('inj-status')?.addEventListener('change', () => { state.injPage = 1; renderInjured(); });
      document.getElementById('pris-search')?.addEventListener('input', debounce(() => { state.prisPage = 1; renderPrisoners(); }, 300));

      document.getElementById('mda-close')?.addEventListener('click', () => closeModalEl('modal-dir-add'));
      document.getElementById('mda-cancel')?.addEventListener('click', () => closeModalEl('modal-dir-add'));
      document.getElementById('mda-save')?.addEventListener('click', saveInlineDictItem);
      document.getElementById('mda-input')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveInlineDictItem(); } });
      document.getElementById('mf-fields')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-inline-add]');
        if (!btn || !state.isAdmin) return;
        const selectEl = btn.parentElement?.querySelector('select');
        openInlineAddModal(btn.dataset.inlineAdd, selectEl);
      });

      const globalMenu = document.getElementById('global-action-menu');
      function closeGlobalMenu() { globalMenu.classList.add('hidden'); }

      function openGlobalMenu(btn, type, rawId, targetType = '') {
        const id = escapeHtml(rawId);
        const tType = escapeHtml(targetType || btn.dataset.targetType || '');
        let itemsHtml = '';
        if (type === 'family') {
          itemsHtml = `
            <button type="button" data-act="open-fam" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-slate-700 hover:bg-slate-50 text-right block">عرض ملف الأسرة</button>
            <button type="button" data-act="edit-fam" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل الاستمارة الشاملة</button>
            ${state.isAdmin ? `<button type="button" data-act="del-fam" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-700 hover:bg-rose-50 text-right block">حذف الأسرة</button>` : ''}`;
        } else if (type === 'individual') {
          itemsHtml = `
            <button type="button" data-act="convert-ind-to-dec" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-700 hover:bg-rose-50 text-right block">تحويل إلى شهيد / متوفي</button>
            <button type="button" data-act="open-ind-fam" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-slate-700 hover:bg-slate-50 text-right block">عرض الأسرة المرتبطة</button>
            <button type="button" data-act="edit-ind" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل بيانات الفرد</button>
            ${state.isAdmin ? `<button type="button" data-act="del-ind" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-700 hover:bg-rose-50 text-right block">حذف الفرد</button>` : ''}`;
        } else if (type === 'special') {
          itemsHtml = `<button type="button" data-act="edit-special" data-id="${id}" data-target-type="${tType}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل بيانات الصعوبة</button>`;
        } else if (type === 'education') {
          itemsHtml = `<button type="button" data-act="edit-education" data-id="${id}" data-target-type="${tType}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل البيانات التعليمية</button>`;
        } else if (type === 'housing') {
          itemsHtml = `<button type="button" data-act="edit-housing" data-id="${id}" data-target-type="family" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل بيانات السكن</button>`;
        } else if (type === 'work') {
          itemsHtml = `<button type="button" data-act="edit-work" data-id="${id}" data-target-type="${tType}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل بيانات العمل والمهنة</button>`;
        } else if (type === 'abroad') {
          itemsHtml = `
            <button type="button" data-act="edit-abr" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل</button>
            ${state.isAdmin ? `<button type="button" data-act="del-abr" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-700 hover:bg-rose-50 text-right block">حذف</button>` : ''}`;
        } else if (type === 'woman') {
          itemsHtml = `
            <button type="button" data-act="edit-wom" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل</button>
            ${state.isAdmin ? `<button type="button" data-act="del-wom" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-700 hover:bg-rose-50 text-right block">حذف</button>` : ''}`;
        } else if (type === 'deceased') {
          itemsHtml = `
            <button type="button" data-act="edit-dec" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل</button>
            ${state.isAdmin ? `<button type="button" data-act="del-dec" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-700 hover:bg-rose-50 text-right block">حذف</button>` : ''}`;
        } else if (type === 'orphan') {
          itemsHtml = `
            <button type="button" data-act="detail-orp" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-sky-700 hover:bg-sky-50 text-right block">عرض البطاقة والتفاصيل</button>
            <button type="button" data-act="edit-orp" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-slate-700 hover:bg-slate-50 text-right block">تعديل</button>
            <button type="button" data-act="print-orp" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-teal-700 hover:bg-teal-50 text-right block">طباعة بطاقة يتيم</button>
            ${state.isAdmin ? `<button type="button" data-act="del-orp" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-600 hover:bg-rose-50 text-right block">حذف</button>` : ''}`;
        } else if (type === 'injured' || type === 'prisoner') {
          const injRec = (state.injured || []).find(x => String(x.id) === String(id));
          const isPris = type === 'prisoner' || (injRec && normalizeArabic(injRec.status || injRec.state || '').includes('اسير'));
          let toggleBtn = '';
          if (isPris) {
            const isFreed = !!(injRec && (injRec.isFreed || injRec.freed));
            toggleBtn = isFreed
              ? `<button type="button" data-act="toggle-inj-freed" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50 text-right block">تراجع عن تسجيل التحرر</button>`
              : `<button type="button" data-act="toggle-inj-freed" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 text-right block">تسجيل تحرر / إفراج</button>`;
          } else {
            const isHealed = !!(injRec && (injRec.isHealed || injRec.healed));
            toggleBtn = isHealed
              ? `<button type="button" data-act="toggle-inj-healed" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50 text-right block">تراجع عن تسجيل الشفاء</button>`
              : `<button type="button" data-act="toggle-inj-healed" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 text-right block">تسجيل شفاء</button>`;
          }

          itemsHtml = `
            ${toggleBtn}
            <button type="button" data-act="convert-inj-to-dec" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-rose-700 hover:bg-rose-50 text-right block">تحويل إلى شهيد / متوفي</button>
            <button type="button" data-act="edit-inj" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-normal text-blue-700 hover:bg-blue-50 text-right block">تعديل</button>
            <button type="button" data-act="del-inj" data-id="${id}" class="w-full px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 text-right block">حذف السجل</button>`;
        }
        globalMenu.innerHTML = itemsHtml;
        globalMenu.classList.remove('hidden');
        const rect = btn.getBoundingClientRect();
        const menuW = 180;
        const left = Math.max(8, Math.min(window.innerWidth - menuW - 8, rect.left));
        const top = (rect.bottom + 140 > window.innerHeight) ? Math.max(8, rect.top - 120) : rect.bottom + 4;
        globalMenu.style.left = left + 'px';
        globalMenu.style.top = top + 'px';
      }

      const handleGlobalDismiss = (e) => {
        if (!e.target.closest('#global-action-menu') && !e.target.closest('[data-action-menu]')) closeGlobalMenu();
        const jhModal = document.getElementById('jh-nav-menu-modal');
        if (jhModal && !jhModal.classList.contains('hidden')) {
          if (!e.target.closest('#jh-nav-menu-panel') && !e.target.closest('#btn-jh-logo') && !e.target.closest('#btn-bottom-nav-more') && !e.target.closest('#btn-mobile-more-menu')) {
            closeJhMenu();
          }
        }
      };

      document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action-menu]');
        if (btn) { e.stopPropagation(); openGlobalMenu(btn, btn.dataset.actionMenu, btn.dataset.id, btn.dataset.targetType); return; }
        handleGlobalDismiss(e);
      });
      document.addEventListener('touchstart', handleGlobalDismiss, { passive: true });

      globalMenu.addEventListener('click', async (e) => {
        const actEl = e.target.closest('[data-act]');
        if (!actEl) return;
        const act = actEl.dataset.act;
        const id = actEl.dataset.id;
        closeGlobalMenu();

        if (act === 'open-fam') openFamilyDetail(id);
        else if (act === 'edit-fam') { const item = state.families.find(x => String(x.id) === String(id)); if (item) openEntityForm('family', item); }
        else if (act === 'del-fam' && state.isAdmin) {
          const item = state.families.find(x => String(x.id) === String(id));
          if (item && await askConfirm('حذف أسرة', `هل أنت متأكد من حذف استمارة "${item.head}"؟`)) {
            const famFormNo = String(item.formNo);
            const famMembers = state.individuals.filter(i => String(i.formNo) === famFormNo);
            const memberIds = famMembers.map(i => String(i.id));
            const memberIdSet = new Set(memberIds);
            const memberNids = new Set(famMembers.map(i => (i.nationalId || '').trim()).filter(Boolean));
            if (item.nationalId) memberNids.add(item.nationalId.trim());

            const delAbroadIds = state.abroad.filter(a => String(a.sourceFamId) === String(item.id) || memberIdSet.has(String(a.sourceIndId)) || (a.nationalId && memberNids.has(a.nationalId.trim()))).map(a => String(a.id));
            const delWomenIds = state.women.filter(w => memberIdSet.has(String(w.sourceIndId)) || (w.nationalId && memberNids.has(w.nationalId.trim()))).map(w => String(w.id));

            state.individuals = state.individuals.filter(i => String(i.formNo) !== famFormNo);
            state.abroad = state.abroad.filter(a => !delAbroadIds.includes(String(a.id)));
            state.women = state.women.filter(w => !delWomenIds.includes(String(w.id)));
            state.families = state.families.filter(x => String(x.id) !== String(id));
            state.modCount++;
            await saveStateToDB();
            sendAdminBundleToCloud([], [
              { sheetName: 'Families', ids: [id] },
              { sheetName: 'Individuals', ids: memberIds },
              { sheetName: 'Abroad', ids: delAbroadIds },
              { sheetName: 'Women', ids: delWomenIds }
            ]);
            refreshAll();
            showToast('تم حذف الأسرة وجميع السجلات المرتبطة بها');
          }
        } else if (act === 'open-ind-fam') {
          const ind = state.individuals.find(x => String(x.id) === String(id));
          const fam = ind ? state.families.find(f => String(f.formNo) === String(ind.formNo)) : null;
          if (fam) openFamilyDetail(fam.id);
          else showToast('لا توجد استمارة أسرة مرتبطة بهذا الفرد');
        } else if (act === 'edit-ind') { const item = state.individuals.find(x => String(x.id) === String(id)); if (item) openEntityForm('individual', item); }
        else if (act === 'del-ind' && state.isAdmin) {
          const item = state.individuals.find(x => String(x.id) === String(id));
          if (item && await askConfirm('حذف فرد', `هل أنت متأكد من حذف "${item.fullName}"؟`)) {
            const indNid = (item.nationalId || '').trim();
            const indFormNo = item.formNo;
            const delAbr = state.abroad.filter(a => String(a.sourceIndId) === String(id) || (indNid && (a.nationalId || '').trim() === indNid)).map(a => String(a.id));
            const delWom = state.women.filter(w => String(w.sourceIndId) === String(id) || (indNid && (w.nationalId || '').trim() === indNid)).map(w => String(w.id));
            state.individuals = state.individuals.filter(x => String(x.id) !== String(id));
            state.abroad = state.abroad.filter(a => !delAbr.includes(String(a.id)));
            state.women = state.women.filter(w => !delWom.includes(String(w.id)));
            if (indFormNo && indFormNo !== '—') syncFamilyLocalCounts(indFormNo);
            state.modCount++;
            await saveStateToDB();
            sendAdminBundleToCloud([], [
              { sheetName: 'Individuals', ids: [id] },
              { sheetName: 'Abroad', ids: delAbr },
              { sheetName: 'Women', ids: delWom }
            ]);
            refreshAll();
            showToast('تم حذف الفرد وتحديث السجلات المرتبطة');
          }
        } else if (act === 'edit-special') openEntityForm('special', { id, targetType: actEl.dataset.targetType });
        else if (act === 'edit-education') openEntityForm('education', { id, targetType: actEl.dataset.targetType });
        else if (act === 'edit-housing') openEntityForm('housing', { id, targetType: 'family' });
        else if (act === 'edit-work') openEntityForm('work', { id, targetType: actEl.dataset.targetType });
        else if (act === 'edit-abr') { const item = state.abroad.find(x => String(x.id) === String(id)); if (item) openEntityForm('abroad', item); }
        else if (act === 'del-abr' && state.isAdmin) {
          const abrItem = state.abroad.find(x => String(x.id) === String(id));
          if (abrItem && await askConfirm('حذف سجل', 'هل تريد حذف هذا السجل؟')) {
            unsyncAbroadOnDelete(abrItem);
            state.abroad = state.abroad.filter(x => String(x.id) !== String(id));
            state.modCount++; await saveStateToDB();
            sendAdminBundleToCloud([], [{ sheetName: 'Abroad', ids: [id] }]);
            refreshAll(); showToast('تم الحذف');
          }
        } else if (act === 'edit-wom') { const item = state.women.find(x => String(x.id) === String(id)); if (item) openEntityForm('woman', item); }
        else if (act === 'del-wom' && state.isAdmin) {
          const womItem = state.women.find(x => String(x.id) === String(id));
          if (womItem && await askConfirm('حذف سجل', 'هل تريد حذف هذا السجل؟')) {
            syncWomanToIndividuals(womItem, true);
            state.women = state.women.filter(x => String(x.id) !== String(id));
            state.modCount++; await saveStateToDB();
            sendAdminBundleToCloud([], [{ sheetName: 'Women', ids: [id] }]);
            refreshAll(); showToast('تم الحذف');
          }
        } else if (act === 'edit-dec') { const item = (state.deceased || []).find(x => String(x.id) === String(id)); if (item) openEntityForm('deceased', item); }
        else if (act === 'del-dec' && state.isAdmin) {
          if (await askConfirm('حذف سجل', 'هل تريد حذف هذا السجل؟')) {
            state.deceased = (state.deceased || []).filter(x => String(x.id) !== String(id));
            state.modCount++; await saveStateToDB();
            sendAdminBundleToCloud([], [{ sheetName: 'Deceased', ids: [id] }]);
            refreshAll(); showToast('تم الحذف');
          }
        } else if (act === 'detail-orp') { openOrphanDetail(id); }
        else if (act === 'print-orp') { printOrphanCard(id); }
        else if (act === 'edit-orp') { const item = (state.orphans || []).find(x => String(x.id) === String(id)); if (item) openEntityForm('orphan', item); }
        else if (act === 'del-orp' && state.isAdmin) {
          const orpItem = (state.orphans || []).find(x => String(x.id) === String(id));
          if (orpItem && await askConfirm('حذف سجل يتيم', 'هل تريد حذف سجل هذا اليتيم؟')) {
            if (!Array.isArray(state.excludedOrphanIds)) state.excludedOrphanIds = [];
            const exIndId = String(orpItem.sourceIndId || '').trim();
            const exNid = toEnglishDigits(orpItem.nationalId || '').trim();
            if (exIndId && !state.excludedOrphanIds.includes(exIndId)) state.excludedOrphanIds.push(exIndId);
            if (exNid && !state.excludedOrphanIds.includes(exNid)) state.excludedOrphanIds.push(exNid);
            state.orphans = (state.orphans || []).filter(x => String(x.id) !== String(id));
            state.modCount++; await saveStateToDB();
            sendAdminBundleToCloud([], [{ sheetName: 'Orphans', ids: [id] }]);
            refreshAll(); showToast('تم الحذف');
          }
        } else if (act === 'edit-inj') { const item = (state.injured || []).find(x => String(x.id) === String(id)); if (item) openEntityForm(normalizeArabic(item.status || item.state || '').includes('اسير') ? 'prisoner' : 'injured', item); }
        else if (act === 'toggle-inj-healed') {
          const item = (state.injured || []).find(x => String(x.id) === String(id));
          if (item) {
            item.isHealed = !item.isHealed;
            state.modCount++;
            await saveStateToDB();
            sendAdminBundleToCloud([{ sheetName: 'Injured', records: [item] }], []);
            refreshAll();
            showToast(item.isHealed ? 'تم تسجيل الشفاء بنجاح (تم الشفاء)' : 'تم التراجع عن تسجيل الشفاء');
          }
        } else if (act === 'toggle-inj-freed') {
          const item = (state.injured || []).find(x => String(x.id) === String(id));
          if (item) {
            item.isFreed = !item.isFreed;
            state.modCount++;
            await saveStateToDB();
            sendAdminBundleToCloud([{ sheetName: 'Injured', records: [item] }], []);
            refreshAll();
            showToast(item.isFreed ? 'تم تسجيل التحرر / الإفراج بنجاح (محرر)' : 'تم التراجع عن تسجيل التحرر');
          }
        } else if (act === 'del-inj') {
          if (await askConfirm('حذف السجل نهائياً', 'هل تريد بالتأكيد حذف هذا السجل نهائياً؟ (ملاحظة: سيتم حذف السجل من هذه القائمة مع الحفاظ على الفرد في السجل العام)')) {
            const item = (state.injured || []).find(x => String(x.id) === String(id));
            const isPris = item && normalizeArabic(item.status || item.state || '').includes('اسير');
            state.injured = (state.injured || []).filter(x => String(x.id) !== String(id));
            if (isPris) {
              resequencePrisoners();
            } else {
              resequenceInjured();
            }
            state.modCount++;
            await saveStateToDB();
            sendAdminBundleToCloud([], [{ sheetName: 'Injured', ids: [id] }]);
            refreshAll();
            showToast('تم حذف السجل بنجاح مع إبقاء الفرد في السجل العام');
          }
        } else if (act === 'convert-inj-to-dec') {
          const injItem = (state.injured || []).find(x => String(x.id) === String(id));
          if (injItem) {
            openEntityForm('deceased', {
              _fromInjuredId: injItem.id, status: 'شهيد', name: injItem.name || '',
              nationalId: injItem.nationalId || '', date: new Date().toISOString().slice(0, 10),
              place: injItem.place || '', desc: injItem.desc || ''
            });
          }
        } else if (act === 'convert-ind-to-dec') {
          const indItem = (state.individuals || []).find(x => String(x.id) === String(id));
          if (indItem) {
            openEntityForm('deceased', {
              _fromIndId: indItem.id, sourceIndId: indItem.id, status: 'شهيد', name: indItem.fullName || '',
              nationalId: indItem.nationalId || '', date: new Date().toISOString().slice(0, 10),
              place: '', desc: ''
            });
          }
        }
      });

      document.getElementById('f-container').addEventListener('click', (e) => {
        if (e.target.closest('[data-action-menu]')) return;
        const openEl = e.target.closest('[data-open-family]');
        if (openEl) openFamilyDetail(openEl.dataset.openFamily);
      });

      document.getElementById('btn-add-family').addEventListener('click', () => openEntityForm('family'));
      document.getElementById('btn-add-ind').addEventListener('click', () => openEntityForm('individual'));
      document.getElementById('btn-add-abroad').addEventListener('click', () => openEntityForm('abroad'));
      document.getElementById('btn-add-woman').addEventListener('click', () => openEntityForm('woman'));
      document.getElementById('btn-add-deceased').addEventListener('click', () => openEntityForm('deceased'));
      document.getElementById('btn-add-injured').addEventListener('click', () => openEntityForm('injured'));
      document.getElementById('btn-add-prisoner').addEventListener('click', () => openEntityForm('prisoner'));

      document.getElementById('fd-body')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-orp-action]');
        if (!btn) return;
        const action = btn.dataset.orpAction;
        if (action === 'goto-deceased') {
          closeModalEl('modal-family-detail');
          switchTab('deceased');
        } else if (action === 'goto-women') {
          closeModalEl('modal-family-detail');
          switchTab('women');
        } else if (action === 'open-family') {
          closeModalEl('modal-family-detail');
          openFamilyDetail(btn.dataset.famId);
        } else if (action === 'print') {
          printOrphanCard(btn.dataset.id);
        } else if (action === 'edit') {
          closeModalEl('modal-family-detail');
          const orp = (state.orphans || []).find(x => String(x.id) === String(btn.dataset.id));
          if (orp) openEntityForm('orphan', orp);
        }
      });
      document.getElementById('fd-close').addEventListener('click', () => closeModalEl('modal-family-detail'));
      document.getElementById('fd-print').addEventListener('click', () => window.print());
      document.getElementById('mf-close').addEventListener('click', () => closeModalEl('modal-form'));
      document.getElementById('mf-cancel').addEventListener('click', () => closeModalEl('modal-form'));

    // =========================================================================
    // تنظيف وحذف التكرارات تلقائياً في قاعدة البيانات (state.individuals)
    // =========================================================================
    function scoreIndividual(i) {
      if (!i) return 0;
      let score = 0;
      const nid = toEnglishDigits(String(i.nationalId || '')).trim();
      if (nid && nid.length === 9) score += 10;
      else if (nid) score += 3;
      if (i.mobile && String(i.mobile).trim()) score += 2;
      if (i.dob && String(i.dob).trim() && String(i.dob).trim() !== '11/11/1111') score += 4;
      if (Number(i.age) > 0) score += 1;
      if (i.marital !== '' && i.marital !== undefined && i.marital !== null) score += 2;
      if (Number(i.eduLevel) > 1) score += 2;
      if (i.jobCode || Number(i.work) === 1) score += 2;
      if (i.branch && String(i.branch).trim()) score += 1;
      if (Number(i.relation) === 0) score += 15; // رب الأسرة أولوية قصوى
      else if (i.relation !== '' && i.relation !== undefined && i.relation !== null) score += 2;
      if (Number(i.hasDiff) === 1) score += 1;
      if (i.specCode) score += 1;
      const idNum = Number(i.id);
      if (!isNaN(idNum) && idNum > 1000000000) score += 0.5;
      return score;
    }

    function mergeIndividualFields(target, source) {
      if (!target || !source) return target;
      const fields = ['nationalId', 'fullName', 'mobile', 'dob', 'age', 'marital', 'gender', 'eduLevel', 'specCode', 'work', 'jobCode', 'hasDiff', 'diffType', 'diffOther', 'isAbroad', 'abroadCountry', 'branch'];
      fields.forEach(f => {
        if ((target[f] === undefined || target[f] === null || target[f] === '' || target[f] === 0) &&
            (source[f] !== undefined && source[f] !== null && source[f] !== '' && source[f] !== 0)) {
          target[f] = source[f];
        }
      });
      return target;
    }

    function deduplicateIndividualsState() {
      if (!Array.isArray(state.individuals) || state.individuals.length <= 1) return { removedCount: 0, deletedIds: [] };

      const initialCount = state.individuals.length;
      const deletedIds = [];
      const nidMap = new Map();
      const formNameMap = new Map();
      const result = [];

      for (let idx = 0; idx < state.individuals.length; idx++) {
        const item = state.individuals[idx];
        if (!item) continue;
        const nid = toEnglishDigits(String(item.nationalId || '')).trim();
        const hasValidNid = (nid && nid.length === 9);
        const formNo = String(item.formNo || '').trim();
        const normName = normalizeCompoundName(item.fullName || item.name || '');

        let matchIdx = -1;
        if (hasValidNid && nidMap.has(nid)) {
          matchIdx = nidMap.get(nid);
        } else if (formNo && normName && formNameMap.has(formNo + '::' + normName)) {
          matchIdx = formNameMap.get(formNo + '::' + normName);
        }

        if (matchIdx !== -1) {
          const existing = result[matchIdx];
          const existingScore = scoreIndividual(existing);
          const itemScore = scoreIndividual(item);

          if (itemScore > existingScore) {
            mergeIndividualFields(item, existing);
            result[matchIdx] = item;
            if (existing && existing.id) deletedIds.push(String(existing.id));
            if (hasValidNid) nidMap.set(nid, matchIdx);
            if (formNo && normName) formNameMap.set(formNo + '::' + normName, matchIdx);
          } else {
            mergeIndividualFields(existing, item);
            if (item && item.id) deletedIds.push(String(item.id));
          }
        } else {
          const newIdx = result.length;
          result.push(item);
          if (hasValidNid) nidMap.set(nid, newIdx);
          if (formNo && normName) formNameMap.set(formNo + '::' + normName, newIdx);
        }
      }

      state.individuals = result;
      return {
        removedCount: initialCount - state.individuals.length,
        deletedIds
      };
    }
    window.deduplicateIndividualsState = deduplicateIndividualsState;

    if (typeof applyLoadedData === 'function') {
      const _origApplyLoadedData = applyLoadedData;
      applyLoadedData = function(saved) {
        _origApplyLoadedData(saved);
        deduplicateIndividualsState();
      };
      window.applyLoadedData = applyLoadedData;
    }

    // =========================================================================
    // فصل وتكوين أسرة مستقلة جديدة عند تعيين فرد كـ "رب الأسرة" (0)
    // =========================================================================
    async function separateMemberToNewFamily({ memberData, oldFormNo, parentFam, collectedMembersList = null, targetIndObj = null, cloudUpserts = [] }) {
      if (!memberData || !oldFormNo) return null;

      // 1. توليد رقم استمارة تسلسلي جديد maxFormNo + 1
      const maxFormNo = (state.families || []).reduce((mx, f) => {
        const n = Number(toEnglishDigits(String(f.formNo || ''))) || 0;
        return n > mx ? n : mx;
      }, 0);
      const newFormNo = String(maxFormNo + 1);

      const resolvedBranch = (memberData.branch || '').trim() || (parentFam ? (parentFam.branch || '') : '');
      const headFullName = (memberData.fullName || '').trim();
      const headNid = toEnglishDigits(memberData.nationalId || '').trim();
      const headMobile = toEnglishDigits(memberData.mobile || '').trim() || (parentFam ? parentFam.mobile : '');
      const headDob = memberData.dob || '';
      const headGender = Number(memberData.gender) === 2 ? 2 : 1;
      const headMarital = memberData.marital ? Number(memberData.marital) : 2;

      // 2. إنشاء استمارة الأسرة الجديدة ونسخ البيانات الأساسية من الاستمارة الأم
      const newFam = {
        id: generateUniqueId(),
        formNo: newFormNo,
        branch: resolvedBranch,
        head: headFullName,
        nationalId: headNid,
        mobile: headMobile,
        dob: headDob,
        gender: headGender,
        marital: headMarital,
        owner: headFullName,
        neighborhood: parentFam?.neighborhood || '',
        address: parentFam?.address || parentFam?.neighborhood || '',
        housingType: parentFam?.housingType || 2,
        tenure: parentFam?.tenure || 1,
        housingNature: parentFam?.housingNature || 1,
        housingCondition: parentFam?.housingCondition || 1,
        floors: 1,
        units: 1,
        aid: 2,
        aidType: 0,
        cashSource: 0,
        inkindSource: 0,
        edu: 1,
        eduStatus: Number(memberData.eduLevel) || 4,
        work: Number(memberData.work) || 2,
        workPlace: 1,
        jobCode: memberData.jobCode || '',
        income: 0,
        hasDiff: Number(memberData.hasDiff) || 2,
        diffType: memberData.diffType || 0,
        diffOther: memberData.diffOther || '',
        isAbroad: Number(memberData.isAbroad) === 1 ? 1 : 0,
        abroadCountry: memberData.abroadCountry || '',
        membersCount: 1,
        males: headGender === 1 ? 1 : 0,
        females: headGender === 2 ? 1 : 0
      };
      state.families.push(newFam);
      if (cloudUpserts) cloudUpserts.push({ sheetName: 'Families', records: [newFam] });

      // 3. تحديث أو إنشاء سجل رب الأسرة الجديد في state.individuals
      let headInd = targetIndObj || null;
      if (!headInd && memberData.existingId) {
        headInd = state.individuals.find(i => String(i.id) === String(memberData.existingId));
      }
      if (!headInd && headNid) {
        headInd = state.individuals.find(i => toEnglishDigits(i.nationalId || '').trim() === headNid);
      }

      const headIndFields = {
        formNo: newFormNo,
        branch: resolvedBranch,
        relCode: 0,
        relation: 0,
        nationalId: headNid,
        fullName: headFullName,
        mobile: headMobile,
        gender: headGender,
        dob: headDob,
        marital: headMarital,
        isAbroad: Number(memberData.isAbroad) === 1 ? 1 : 0,
        abroadCountry: memberData.abroadCountry || '',
        age: (calcAgeFromDob(headDob) ?? (Number(memberData.age) || 30)),
        enrolled: 1,
        eduLevel: Number(memberData.eduLevel) || 4,
        specCode: memberData.specCode || '',
        work: Number(memberData.work) || 2,
        jobCode: memberData.jobCode || '',
        hasDiff: Number(memberData.hasDiff) || 2,
        diffType: memberData.diffType || 0,
        diffOther: memberData.diffOther || ''
      };

      if (headInd) {
        Object.assign(headInd, headIndFields);
      } else {
        headInd = Object.assign({ id: generateUniqueId() }, headIndFields);
        state.individuals.unshift(headInd);
      }
      syncFemaleToWomenSection(headInd);
      syncIndividualToAbroad(headInd);
      syncDifficultyToInjured(headInd, false);
      if (cloudUpserts) cloudUpserts.push({ sheetName: 'Individuals', records: [headInd] });

      // 4. فحص ونقل الأبناء (أحفاد في الاستمارة القديمة يطابق اسم أبيهم اسم رب الأسرة الجديد)
      const headTokens = getNameTokens(headFullName);
      const headFirst = headTokens[0] || '';
      const headGrandfather = headTokens[1] || '';

      const transferredChildIds = new Set();
      (state.individuals || []).forEach(child => {
        if (String(child.formNo) !== String(oldFormNo) || String(child.id) === String(headInd.id)) return;
        const role = getRelationRole(child.relation);
        if (!role.isGrandchild) return;
        const cToks = getNameTokens(child.fullName || child.name || '');
        if (cToks.length < 2) return;
        if (headFirst && cToks[1] === headFirst) {
          if (headGrandfather && cToks.length >= 3 && cToks[2] !== headGrandfather) return;
          child.formNo = newFormNo;
          child.branch = resolvedBranch;
          child.relation = 2; // ابن/ابنة
          child.relCode = 2;
          transferredChildIds.add(String(child.id));
          syncFemaleToWomenSection(child);
          syncIndividualToAbroad(child);
          syncDifficultyToInjured(child, false);
          if (cloudUpserts) cloudUpserts.push({ sheetName: 'Individuals', records: [child] });
        }
      });

      // 5. فحص ونقل الزوجة (زوجة ابن / كنة كود 7 أو 9 في الاستمارة القديمة)
      const daughtersInLaw = (state.individuals || []).filter(w =>
        String(w.formNo) === String(oldFormNo) &&
        String(w.id) !== String(headInd.id) &&
        Number(w.gender) === 2 &&
        getRelationRole(w.relation).isDaughterInLaw
      );

      let wifeInd = null;
      if (daughtersInLaw.length === 1) {
        // إذا كانت وحيدة بصفة زوجة ابن في الاستمارة القديمة، تُنقل تلقائياً
        wifeInd = daughtersInLaw[0];
      } else if (daughtersInLaw.length > 1) {
        // عند وجود أكثر من زوجة ابن، نطلب تأكيداً صريحاً بالاسم لمنع النقل بالخطأ
        for (const candWife of daughtersInLaw) {
          const candName = candWife.fullName || candWife.name || 'هذه السيدة';
          const okWife = await askConfirm(
            'تأكيد نقل الزوجة',
            `هل ${candName} هي زوجة رب الأسرة الجديد ليتم نقلها معه؟`
          );
          if (okWife) {
            wifeInd = candWife;
            break;
          }
        }
      }

      if (wifeInd) {
        wifeInd.formNo = newFormNo;
        wifeInd.branch = resolvedBranch;
        wifeInd.relation = 1; // زوج/زوجة
        wifeInd.relCode = 1;
        syncFemaleToWomenSection(wifeInd);
        syncIndividualToAbroad(wifeInd);
        syncDifficultyToInjured(wifeInd, false);
        if (cloudUpserts) cloudUpserts.push({ sheetName: 'Individuals', records: [wifeInd] });
      }

      // 6. إذا كان هناك قائمة collectedMembersList للاستمارة الأم، استبعاد الأفراد المنقولين منها
      if (Array.isArray(collectedMembersList)) {
        const removeIds = new Set([String(headInd.id)]);
        transferredChildIds.forEach(id => removeIds.add(String(id)));
        if (wifeInd) removeIds.add(String(wifeInd.id));

        for (let i = collectedMembersList.length - 1; i >= 0; i--) {
          const m = collectedMembersList[i];
          const mId = String(m.existingId || '');
          const mNid = toEnglishDigits(m.nationalId || '').trim();
          if (removeIds.has(mId) || (mNid && (mNid === headNid || (wifeInd && mNid === toEnglishDigits(wifeInd.nationalId || '').trim())))) {
            collectedMembersList.splice(i, 1);
          }
        }
      }

      // 7. تحديث أعداد أفراد الأسرتين (الجديدة والأم)
      syncFamilyLocalCounts(newFormNo);
      syncFamilyLocalCounts(oldFormNo);
      if (cloudUpserts && parentFam) cloudUpserts.push({ sheetName: 'Families', records: [parentFam] });

      showToast(`تم فصل وتكوين أسرة جديدة رقم (${newFormNo}) لرب الأسرة: ${headFullName}`, 'success');
      return newFam;
    }

      // =========================================================================
      // Smart Validation Helpers: Basic Data Completeness Check Before Save
      // =========================================================================
      function highlightFieldAsMissing(el) {
        if (!el) return;
        el.classList.add('border-orange-500', 'ring-2', 'ring-orange-300', 'bg-orange-50/40');
        el.style.borderColor = '#f97316';
        el.style.boxShadow = '0 0 0 3px rgba(249, 115, 22, 0.35)';
        el.style.backgroundColor = '#fff7ed';

        const clear = () => {
          el.classList.remove('border-orange-500', 'ring-2', 'ring-orange-300', 'bg-orange-50/40');
          el.style.borderColor = '';
          el.style.boxShadow = '';
          el.style.backgroundColor = '';
          el.removeEventListener('input', clear);
          el.removeEventListener('change', clear);
        };
        el.addEventListener('input', clear);
        el.addEventListener('change', clear);
      }

      function clearHighlightedMissingFields(elements) {
        (elements || []).forEach(el => {
          if (!el) return;
          el.classList.remove('border-orange-500', 'ring-2', 'ring-orange-300', 'bg-orange-50/40');
          el.style.borderColor = '';
          el.style.boxShadow = '';
          el.style.backgroundColor = '';
        });
      }

      function showCompletenessWarningModal(missingPersons, firstMissingEl) {
        return new Promise((resolve) => {
          let modal = document.getElementById('modal-completeness-warning');
          if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-completeness-warning';
            modal.className = 'fixed inset-0 z-[80] hidden items-center justify-center p-3 sm:p-4 modal-backdrop bg-slate-900/60 backdrop-blur-sm';
            document.body.appendChild(modal);
          }

          const listHtml = missingPersons.map(p => `
            <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
              <div class="font-medium text-slate-800 flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                <span>${escapeHtml(p.name)}</span>
              </div>
              <div class="flex flex-wrap items-center gap-1">
                ${p.missingFields.map(f => `<span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300/70 text-[11px] font-normal">${escapeHtml(f)}</span>`).join('')}
              </div>
            </div>
          `).join('');

          modal.innerHTML = `
            <div class="app-modal-panel bg-white rounded-2xl shadow-2xl max-w-lg w-full p-5 sm:p-6 border border-amber-200 space-y-4 animate-in fade-in zoom-in-95 duration-150 text-right" dir="rtl">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                  </svg>
                </div>
                <div class="space-y-1 flex-1">
                  <h3 class="text-base font-semibold text-slate-900">تنبيه: نقص في البيانات الأساسية</h3>
                  <p class="text-xs text-slate-600 leading-relaxed">
                    تم رصد حقول أساسية غير مكتملة (الجنس، صلة القرابة، أو الحالة الاجتماعية لمن هم 16 سنة فأكثر). يُرجى تحديد الإجراء المناسب:
                  </p>
                </div>
              </div>

              <div class="max-h-52 overflow-y-auto space-y-2 pr-0.5 custom-scrollbar">
                ${listHtml}
              </div>

              <div class="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
                <button id="btn-warn-complete" type="button" class="order-1 sm:order-1 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  العودة لإكمال البيانات
                </button>
                <button id="btn-warn-save-anyway" type="button" class="order-2 sm:order-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium border border-slate-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                  حفظ البيانات المضافة كما هي
                </button>
                <button id="btn-warn-cancel" type="button" class="order-3 sm:order-3 px-3 py-2.5 rounded-xl bg-transparent hover:bg-rose-50 text-rose-600 text-xs font-medium border border-transparent hover:border-rose-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                  إلغاء التعديل
                </button>
              </div>
            </div>
          `;

          modal.classList.remove('hidden');
          modal.classList.add('flex');

          const closeModal = () => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
          };

          document.getElementById('btn-warn-complete').onclick = () => {
            closeModal();
            resolve('complete');
          };

          document.getElementById('btn-warn-save-anyway').onclick = () => {
            closeModal();
            resolve('save_anyway');
          };

          document.getElementById('btn-warn-cancel').onclick = () => {
            closeModal();
            resolve('cancel');
          };
        });
      }

      // =========================================================================
      // Form Submit: Dual Path (Admin Direct Sync vs Normal User Instant Local + Silent Cloud Request)
      // =========================================================================
      document.getElementById('mf-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const data = Object.fromEntries(fd.entries());
        const err = document.getElementById('mf-error');
        err.classList.add('hidden');

        let cloudUpserts = [];
        let reqSheetName = '';
        let reqSection = '';
        let reqType = 'update';
        let reqOldData = null;
        let reqNewData = null;
        let reqTargetId = '';

        if (currentFormCtx.type === 'special') {
          const tType = data.targetType;
          const tId = data.targetId;
          const newHasDiff = Number(data.hasDiff);
          const selectedVal = (data.diffType || '').trim();
          const extraOther = (data.diffOther || '').trim();
          const catMap = { 'حركية': 1, 'بصرية': 2, 'سمعية / نطق': 3, 'ذهنية': 4, 'نفسية': 5, 'متعددة': 6, 'أخرى': 7 };

          let finalHasDiff = newHasDiff, finalDiffType = 0, finalDiffOther = '';
          if (finalHasDiff === 1) {
            if (selectedVal in catMap) {
              if (selectedVal === 'أخرى') { finalDiffType = 7; finalDiffOther = extraOther || 'أخرى'; }
              else { finalDiffType = catMap[selectedVal]; finalDiffOther = extraOther || ''; }
            } else if (selectedVal) {
              const foundKey = Object.keys(state.diffs || {}).find(k => (state.diffs[k] || '').trim() === selectedVal);
              finalDiffType = 7;
              finalDiffOther = foundKey ? String(foundKey) : selectedVal;
            } else { finalDiffType = 7; finalDiffOther = extraOther || 'أخرى'; }
          } else { finalHasDiff = 2; finalDiffType = 0; finalDiffOther = ''; }

          if (tType === 'family') {
            const fam = state.families.find(x => String(x.id) === String(tId));
            if (fam) {
              reqOldData = JSON.parse(JSON.stringify(fam));
              fam.hasDiff = finalHasDiff; fam.diffType = finalDiffType; fam.diffOther = finalDiffOther;
              const headInd = state.individuals.find(i => String(i.formNo) === String(fam.formNo) && (Number(i.relation) === 0 || i.nationalId === fam.nationalId));
              if (headInd) {
                headInd.hasDiff = finalHasDiff; headInd.diffType = finalDiffType; headInd.diffOther = finalDiffOther;
                cloudUpserts.push({ sheetName: 'Individuals', records: [headInd] });
              }
              syncDifficultyToInjured(headInd || fam, !headInd);
              reqSheetName = 'Families'; reqSection = 'الصعوبات'; reqTargetId = fam.id; reqNewData = JSON.parse(JSON.stringify(fam));
              cloudUpserts.push({ sheetName: 'Families', records: [fam] });
            }
          } else {
            const ind = state.individuals.find(x => String(x.id) === String(tId));
            if (ind) {
              reqOldData = JSON.parse(JSON.stringify(ind));
              ind.hasDiff = finalHasDiff; ind.diffType = finalDiffType; ind.diffOther = finalDiffOther;
              if (Number(ind.relation) === 0) {
                const fam = state.families.find(f => String(f.formNo) === String(ind.formNo));
                if (fam) { fam.hasDiff = finalHasDiff; fam.diffType = finalDiffType; fam.diffOther = finalDiffOther; cloudUpserts.push({ sheetName: 'Families', records: [fam] }); }
              }
              syncDifficultyToInjured(ind, false);
              reqSheetName = 'Individuals'; reqSection = 'الصعوبات'; reqTargetId = ind.id; reqNewData = JSON.parse(JSON.stringify(ind));
              cloudUpserts.push({ sheetName: 'Individuals', records: [ind] });
            }
          }
        } else if (currentFormCtx.type === 'education') {
          const tType = data.targetType;
          const tId = data.targetId;
          const newEdu = Number(data.eduLevel);
          const newSpec = (data.specCode || '').trim();
          if (tType === 'family') {
            const fam = state.families.find(x => String(x.id) === String(tId));
            if (fam) {
              reqOldData = JSON.parse(JSON.stringify(fam));
              fam.eduStatus = newEdu; fam.specCode = newSpec;
              const headInd = state.individuals.find(i => String(i.formNo) === String(fam.formNo) && (Number(i.relation) === 0 || i.nationalId === fam.nationalId));
              if (headInd) { headInd.eduLevel = newEdu; headInd.specCode = newSpec; cloudUpserts.push({ sheetName: 'Individuals', records: [headInd] }); }
              reqSheetName = 'Families'; reqSection = 'التعليم'; reqTargetId = fam.id; reqNewData = JSON.parse(JSON.stringify(fam));
              cloudUpserts.push({ sheetName: 'Families', records: [fam] });
            }
          } else {
            const ind = state.individuals.find(x => String(x.id) === String(tId));
            if (ind) {
              reqOldData = JSON.parse(JSON.stringify(ind));
              ind.eduLevel = newEdu; ind.specCode = newSpec;
              const fam = state.families.find(f => String(f.formNo) === String(ind.formNo));
              if (fam && (Number(ind.relation) === 0 || fam.nationalId === ind.nationalId)) {
                fam.eduStatus = newEdu; fam.specCode = newSpec; cloudUpserts.push({ sheetName: 'Families', records: [fam] });
              }
              reqSheetName = 'Individuals'; reqSection = 'التعليم'; reqTargetId = ind.id; reqNewData = JSON.parse(JSON.stringify(ind));
              cloudUpserts.push({ sheetName: 'Individuals', records: [ind] });
            }
          }
        } else if (currentFormCtx.type === 'housing') {
          const tId = data.targetId;
          const fam = state.families.find(x => String(x.id) === String(tId));
          if (fam) {
            reqOldData = JSON.parse(JSON.stringify(fam));
            fam.housingType = Number(data.housingType); fam.tenure = Number(data.tenure);
            fam.housingNature = Number(data.housingNature); fam.housingCondition = Number(data.housingCondition);
            if (data.floors) fam.floors = Number(data.floors);
            if (data.units) fam.units = Number(data.units);
            reqSheetName = 'Families'; reqSection = 'السكن'; reqTargetId = fam.id; reqNewData = JSON.parse(JSON.stringify(fam));
            cloudUpserts.push({ sheetName: 'Families', records: [fam] });
          }
        } else if (currentFormCtx.type === 'work') {
          const tType = data.targetType;
          const tId = data.targetId;
          const newWork = Number(data.work);
          const newJob = (data.jobCode || '').trim();
          if (tType === 'family') {
            const fam = state.families.find(x => String(x.id) === String(tId));
            if (fam) {
              reqOldData = JSON.parse(JSON.stringify(fam));
              fam.work = newWork; fam.jobCode = newJob;
              fam.workPlace = Number(data.workPlace) || 1; fam.income = Number(data.income) || 0;
              const headInd = state.individuals.find(i => String(i.formNo) === String(fam.formNo) && (Number(i.relation) === 0 || i.nationalId === fam.nationalId));
              if (headInd) { headInd.work = newWork; headInd.jobCode = newJob; cloudUpserts.push({ sheetName: 'Individuals', records: [headInd] }); }
              reqSheetName = 'Families'; reqSection = 'العمل'; reqTargetId = fam.id; reqNewData = JSON.parse(JSON.stringify(fam));
              cloudUpserts.push({ sheetName: 'Families', records: [fam] });
            }
          } else {
            const ind = state.individuals.find(x => String(x.id) === String(tId));
            if (ind) {
              reqOldData = JSON.parse(JSON.stringify(ind));
              ind.work = newWork; ind.jobCode = newJob;
              const fam = state.families.find(f => String(f.formNo) === String(ind.formNo));
              if (fam && (Number(ind.relation) === 0 || fam.nationalId === ind.nationalId)) {
                fam.work = newWork; fam.jobCode = newJob; cloudUpserts.push({ sheetName: 'Families', records: [fam] });
              }
              reqSheetName = 'Individuals'; reqSection = 'العمل'; reqTargetId = ind.id; reqNewData = JSON.parse(JSON.stringify(ind));
              cloudUpserts.push({ sheetName: 'Individuals', records: [ind] });
            }
          }
        } else if (currentFormCtx.type === 'family') {
          const nidRes = validateNationalId(data.nationalId, false);
          if (!nidRes.ok) { err.textContent = nidRes.msg; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const nid = nidRes.nid;
          const oldFamNid = currentFormCtx.item ? (currentFormCtx.item.nationalId || '').trim() : '';
          const fNo = toEnglishDigits(data.formNo || '').trim();
          const oldFormNo = currentFormCtx.item ? String(currentFormCtx.item.formNo || '').trim() : '';
          const dupFormNo = state.families.find(f => fNo && String(f.formNo).trim() === fNo && (!currentFormCtx.item || String(f.id) !== String(currentFormCtx.item.id)));
          if (dupFormNo) { err.textContent = `رقم الاستمارة (${fNo}) مستخدم مسبقاً لأسرة: ${dupFormNo.head}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const famBranch = (data.branch || '').trim();
          const famDob = (data.dob || '').trim();
          const decHead = findDeceasedByNationalId(nid);
          if (decHead) { err.textContent = `تعذر الحفظ: صاحب رقم الهوية (${nid}) مسجل مسبقاً في سجل الشهداء والمتوفين باسم: ${decHead.name}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const dup = state.families.find(f => nid && f.nationalId === nid && (!currentFormCtx.item || String(f.id) !== String(currentFormCtx.item.id)));
          if (dup) { err.textContent = `رقم الهوية (${nid}) مسجل مسبقاً لرب الأسرة: ${dup.head}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

          const memberRows = Array.from(document.querySelectorAll('#fam-members-list .member-row'));
          const collectedMembers = memberRows.map(row => {
            const get = (k) => row.querySelector(`[data-m="${k}"]`)?.value ?? '';
            const prevRelRaw = row.querySelector('[data-m="relation"]')?.dataset?.prevRel;
            return {
              existingId: row.dataset.indId ? String(row.dataset.indId).trim() : '',
              fullName: get('fullName').trim(), nationalId: get('nationalId').trim(),
              relation: get('relation') !== '' ? Number(get('relation')) : 2,
              prevRelation: prevRelRaw !== undefined && prevRelRaw !== '' ? Number(prevRelRaw) : 2,
              gender: Number(get('gender') || 1), marital: get('marital') ? Number(get('marital')) : '',
              dob: get('dob'), age: (calcAgeFromDob(get('dob')) !== null ? calcAgeFromDob(get('dob')) : Number(get('age') || 0)),
              eduLevel: Number(get('eduLevel') || 1), specCode: get('specCode'),
              work: Number(get('work') || 2), jobCode: get('jobCode'),
              hasDiff: Number(get('hasDiff') || 2), diffType: get('diffOther') ? 7 : 0, diffOther: get('diffOther'),
              isAbroad: Number(get('isAbroad')) === 1 ? 1 : 0,
              abroadCountry: Number(get('isAbroad')) === 1 ? get('abroadCountry').trim() : ''
            };
          }).filter(m => m.fullName);

          for (const m of collectedMembers) {
            const mNidRes = validateNationalId(m.nationalId, false);
            if (!mNidRes.ok) { err.textContent = `خطأ في هوية الفرد (${m.fullName}): ${mNidRes.msg}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
            m.nationalId = mNidRes.nid;
            const decMem = findDeceasedByNationalId(m.nationalId);
            if (decMem) { err.textContent = `تعذر الحفظ: صاحب رقم الهوية (${m.nationalId}) للفرد (${m.fullName}) مسجل مسبقاً في سجل الشهداء والمتوفين باسم: ${decMem.name}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          }

          // قفل منع التكرار داخل الاستمارة الشاملة ومع قاعدة البيانات
          const allFormPersons = [];
          if (data.head && data.head.trim()) {
            allFormPersons.push({
              fullName: data.head.trim(),
              normName: normalizeCompoundName(data.head),
              nationalId: nid,
              isHead: true,
              existingId: currentFormCtx.item ? (state.individuals.find(i => isHeadIndividualOfFamily(i, currentFormCtx.item))?.id || '') : ''
            });
          }
          collectedMembers.forEach(m => {
            allFormPersons.push({
              fullName: m.fullName.trim(),
              normName: normalizeCompoundName(m.fullName),
              nationalId: m.nationalId,
              isHead: false,
              existingId: m.existingId || ''
            });
          });

          // 1. فحص التكرار داخل نفس الاستمارة برقم الهوية
          const formPersonsNidsMap = new Map();
          for (const p of allFormPersons) {
            if (p.nationalId) {
              if (formPersonsNidsMap.has(p.nationalId)) {
                err.textContent = `يوجد تكرار في بيانات الفرد [${p.fullName} / ${p.nationalId}]، يرجى إزالة التكرار قبل الحفظ`;
                err.classList.remove('hidden');
                err.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
              }
              formPersonsNidsMap.set(p.nationalId, p);
            }
          }

          // 2. فحص التكرار داخل نفس الاستمارة بالاسم الرباعي الكامل
          const formPersonsNamesMap = new Map();
          for (const p of allFormPersons) {
            if (p.normName) {
              if (formPersonsNamesMap.has(p.normName)) {
                err.textContent = `يوجد تكرار في بيانات الفرد [${p.fullName}]، يرجى إزالة التكرار قبل الحفظ`;
                err.classList.remove('hidden');
                err.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
              }
              formPersonsNamesMap.set(p.normName, p);
            }
          }

          // 3. فحص إذا كان رقم الهوية مسجلاً مسبقاً لفرد آخر في قاعدة البيانات (state.individuals)
          for (const p of allFormPersons) {
            if (p.nationalId) {
              const dupInDb = state.individuals.find(i => {
                if (toEnglishDigits(i.nationalId || '').trim() !== p.nationalId) return false;
                if (p.existingId && String(i.id) === String(p.existingId)) return false;
                if (currentFormCtx.item && String(i.formNo) === String(fNo)) {
                  if (p.isHead && isHeadIndividualOfFamily(i, currentFormCtx.item)) return false;
                }
                return true;
              });
              if (dupInDb) {
                err.textContent = `يوجد تكرار في بيانات الفرد [${p.fullName} / ${p.nationalId}]، يرجى إزالة التكرار قبل الحفظ`;
                err.classList.remove('hidden');
                err.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
              }
            }
          }

          // فحص اكتمال البيانات الأساسية (الجنس، صلة القرابة، الحالة الاجتماعية لمن هم 16 سنة فأكثر)
          const famMissingPersons = [];
          const famMissingElements = [];
          let famFirstMissingEl = null;

          const addFamMissing = (personName, missingLabel, el) => {
            if (!el) return;
            highlightFieldAsMissing(el);
            famMissingElements.push(el);
            if (!famFirstMissingEl) famFirstMissingEl = el;
            let p = famMissingPersons.find(x => x.name === personName);
            if (!p) {
              p = { name: personName, missingFields: [] };
              famMissingPersons.push(p);
            }
            if (!p.missingFields.includes(missingLabel)) {
              p.missingFields.push(missingLabel);
            }
          };

          // 1. فحص رب الأسرة
          const headPersonName = (data.head || '').trim() || 'رب الأسرة';
          const headGenderEl = document.querySelector('#modal-form select[name="gender"]');
          const headGenderVal = (headGenderEl?.value ?? data.gender ?? '').trim();
          const headGenderTxt = headGenderEl?.options[headGenderEl.selectedIndex]?.text || '';
          if (!headGenderVal || (headGenderVal !== '1' && headGenderVal !== '2') || headGenderTxt.includes('اختر')) {
            addFamMissing(`رب الأسرة (${headPersonName})`, 'الجنس', headGenderEl);
          }

          const headMaritalEl = document.querySelector('#modal-form select[name="marital"]');
          const headMaritalVal = (headMaritalEl?.value ?? data.marital ?? '').trim();
          const headMaritalTxt = headMaritalEl?.options[headMaritalEl.selectedIndex]?.text || '';
          if (!headMaritalVal || headMaritalVal === '' || headMaritalVal === '0' || isNaN(Number(headMaritalVal)) || headMaritalTxt.includes('اختر')) {
            addFamMissing(`رب الأسرة (${headPersonName})`, 'الحالة الاجتماعية', headMaritalEl);
          }

          // 2. فحص أفراد الأسرة
          for (const row of memberRows) {
            const nameInp = row.querySelector('[data-m="fullName"]');
            const mName = nameInp?.value?.trim() || '';
            if (!mName) continue;

            // الجنس
            const mGenderEl = row.querySelector('[data-m="gender"]');
            const mGenderVal = mGenderEl?.value?.trim();
            const mGenderTxt = mGenderEl?.options[mGenderEl.selectedIndex]?.text || '';
            if (!mGenderVal || (mGenderVal !== '1' && mGenderVal !== '2') || mGenderTxt.includes('اختر')) {
              addFamMissing(mName, 'الجنس', mGenderEl);
            }

            // صلة القرابة برب الأسرة
            const mRelEl = row.querySelector('[data-m="relation"]');
            const mRelVal = mRelEl?.value?.trim();
            const mRelTxt = mRelEl?.options[mRelEl.selectedIndex]?.text || '';
            if (!mRelVal || mRelVal === '' || isNaN(Number(mRelVal)) || mRelTxt.includes('اختر')) {
              addFamMissing(mName, 'صلة القرابة برب الأسرة', mRelEl);
            }

            // الحالة الاجتماعية لمن عمره 16 فأكثر
            const mDob = row.querySelector('[data-m="dob"]')?.value?.trim();
            const mAgeInp = row.querySelector('[data-m="age"]')?.value?.trim();
            const mCalcAge = calcAgeFromDob(mDob);
            const mAge = mCalcAge !== null ? mCalcAge : Number(mAgeInp || 0);

            if (mAge >= 16) {
              const mMarEl = row.querySelector('[data-m="marital"]');
              const mMarVal = mMarEl?.value?.trim();
              const mMarTxt = mMarEl?.options[mMarEl.selectedIndex]?.text || '';
              if (!mMarVal || mMarVal === '' || mMarVal === '0' || isNaN(Number(mMarVal)) || mMarTxt.includes('اختر')) {
                addFamMissing(mName, 'الحالة الاجتماعية (16 سنة فأكثر)', mMarEl);
              }
            }
          }

          if (famMissingPersons.length > 0) {
            const decision = await showCompletenessWarningModal(famMissingPersons, famFirstMissingEl);
            if (decision === 'complete') {
              if (famFirstMissingEl) {
                famFirstMissingEl.focus();
                famFirstMissingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
              return;
            } else if (decision === 'cancel') {
              clearHighlightedMissingFields(famMissingElements);
              closeModalEl('modal-form');
              return;
            } else if (decision === 'save_anyway') {
              clearHighlightedMissingFields(famMissingElements);
            }
          }

          const headIsAbrFlag = Number(data.isAbroad) === 1 ? 1 : 0;
          const headAbrCountryStr = headIsAbrFlag === 1 ? (data.abroadCountry || '').trim() : '';
          collectedMembers.forEach(m => {
            if (Number(m.relation) === 0 || (nid && m.nationalId && m.nationalId === nid) || (data.head.trim() && normalizeArabic(m.fullName) === normalizeArabic(data.head.trim()))) {
              m.isAbroad = headIsAbrFlag; m.abroadCountry = headAbrCountryStr;
            }
          });

          const localCollected = collectedMembers.filter(m => Number(m.isAbroad) !== 1);
          const mCount = collectedMembers.length ? localCollected.length : (Number(data.membersCount) || 1);
          const malesC = collectedMembers.length ? localCollected.filter(m => m.gender === 1).length : 0;
          const femalesC = collectedMembers.length ? localCollected.filter(m => m.gender === 2).length : 0;

          const famPayload = {
            formNo: fNo, branch: famBranch, dob: famDob, owner: (data.owner || data.head).trim(),
            head: data.head.trim(), gender: Number(data.gender) === 2 ? 2 : 1,
            marital: data.marital ? Number(data.marital) : 2,
            isAbroad: headIsAbrFlag, abroadCountry: headAbrCountryStr,
            address: (data.address || data.neighborhood || '').trim(),
            floors: Number(data.floors) || 1, neighborhood: (data.neighborhood || '').trim(),
            mobile: (data.mobile || '').trim(), nationalId: nid,
            units: Number(data.units) || 1, membersCount: mCount, males: malesC, females: femalesC,
            housingType: Number(data.housingType) || 2, tenure: Number(data.tenure) || 1,
            housingNature: Number(data.housingNature) || 1, housingCondition: Number(data.housingCondition) || 1,
            aid: Number(data.aid) || 2, aidType: Number(data.aidType) || 0,
            cashSource: Number(data.cashSource) || 0, inkindSource: Number(data.inkindSource) || 0,
            edu: 1, eduStatus: Number(data.eduStatus) || 4,
            work: Number(data.work) || 2, workPlace: 1, jobCode: data.jobCode || '',
            income: Number(data.income) || 0, hasDiff: Number(data.hasDiff) || 2,
            diffType: data.diffOther ? 7 : 0, diffOther: data.diffOther || ''
          };

          const prevFamMembersSnapshot = JSON.parse(JSON.stringify((state.individuals || []).filter(i => String(i.formNo) === String(fNo))));
          const prevWomenIdsSnapshot = (state.women || []).map(w => String(w.id));
          const prevAbroadIdsSnapshot = (state.abroad || []).map(a => String(a.id));

          let savedFam = currentFormCtx.item;
          if (savedFam) {
            reqType = 'update';
            reqOldData = JSON.parse(JSON.stringify(savedFam));
            reqOldData._snapshot = { individuals: prevFamMembersSnapshot, womenIds: prevWomenIdsSnapshot, abroadIds: prevAbroadIdsSnapshot };
            if (oldFormNo && oldFormNo !== fNo) state.individuals.forEach(i => { if (String(i.formNo) === oldFormNo) i.formNo = fNo; });
            if (oldFamNid && nid && oldFamNid !== nid) cascadeNationalIdUpdate(oldFamNid, nid);
            Object.assign(savedFam, famPayload);
          } else {
            reqType = 'create';
            savedFam = Object.assign({ id: generateUniqueId() }, famPayload);
            state.families.push(savedFam);
          }

          const existingHeadInd = state.individuals.find(i =>
            String(i.formNo) === String(fNo) &&
            (Number(i.relation) === 0 || (nid && (i.nationalId || '').trim() === nid))
          );

          // فحص أفراد الاستمارة الذين تم تعيين علاقتهم كـ "رب الأسرة" (0) لفصلهم في أسرة مستقلة جديدة
          for (let mIdx = collectedMembers.length - 1; mIdx >= 0; mIdx--) {
            const m = collectedMembers[mIdx];
            const isOriginalHead = (existingHeadInd && m.existingId && String(m.existingId) === String(existingHeadInd.id)) ||
                                   (nid && m.nationalId && m.nationalId === nid) ||
                                   (data.head && normalizeArabic(m.fullName) === normalizeArabic(data.head));
            if (Number(m.relation) === 0 && !isOriginalHead) {
              const okSep = await askConfirm('فصل وتكوين أسرة مستقلة', `هل تريد فصل ${m.fullName} في استمارة أسرة مستقلة جديدة ليكون رب الأسرة فيها؟`);
              if (okSep) {
                await separateMemberToNewFamily({
                  memberData: m,
                  oldFormNo: fNo,
                  parentFam: savedFam,
                  collectedMembersList: collectedMembers,
                  cloudUpserts
                });
              } else {
                // إلغاء: إعادة العلاقة السابقة وإبقاؤه في الاستمارة دون حذف
                const prevRel = (m.prevRelation !== 0 && m.prevRelation !== undefined && m.prevRelation !== null && m.prevRelation !== '')
                  ? Number(m.prevRelation)
                  : 2;
                m.relation = prevRel;
                m.relCode = prevRel;
              }
            }
          }

          const nonHeadMembers = collectedMembers.filter(m =>
            Number(m.relation) !== 0 &&
            !(existingHeadInd && m.existingId && String(m.existingId) === String(existingHeadInd.id)) &&
            !(nid && m.nationalId && m.nationalId === nid)
          );
          const prevFamMembers = (state.individuals || []).filter(i => String(i.formNo) === String(fNo));
          const widowCandidates = [];
          const createdOrUpdatedMembers = [];

          if (currentFormCtx.item || nonHeadMembers.length > 0) {
            const keptIds = new Set();
            if (existingHeadInd) keptIds.add(String(existingHeadInd.id));

            const sortedMembers = sortMembersByAgeDesc(nonHeadMembers);
            sortedMembers.forEach(m => {
              let existingInd = (m.existingId ? state.individuals.find(i => String(i.id) === String(m.existingId)) : null) ||
                (m.nationalId ? state.individuals.find(i => String(i.formNo) === String(fNo) && (i.nationalId || '').trim() === m.nationalId) : null);

              const prevMatch = existingInd || prevFamMembers.find(pm => (m.nationalId && (pm.nationalId || '').trim() === m.nationalId));
              const wasWidow = prevMatch && Number(prevMatch.marital) === 3;
              const memberFields = {
                formNo: fNo, branch: famBranch, relCode: m.relation, nationalId: m.nationalId,
                fullName: m.fullName, relation: m.relation, gender: m.gender, dob: m.dob,
                marital: m.marital || '', isAbroad: m.isAbroad || 0, abroadCountry: m.abroadCountry || '',
                age: (calcAgeFromDob(m.dob) ?? m.age), enrolled: 1, eduLevel: m.eduLevel, specCode: m.specCode,
                work: m.work, jobCode: m.jobCode, hasDiff: m.hasDiff, diffType: m.diffType, diffOther: m.diffOther
              };

              if (existingInd) {
                Object.assign(existingInd, memberFields);
              } else {
                existingInd = Object.assign({ id: generateUniqueId() }, memberFields);
                state.individuals.unshift(existingInd);
              }
              keptIds.add(String(existingInd.id));
              createdOrUpdatedMembers.push(existingInd);
              syncFemaleToWomenSection(existingInd);
              syncIndividualToAbroad(existingInd);
              syncDifficultyToInjured(existingInd, false);
              if (Number(existingInd.gender) === 2 && Number(existingInd.marital) === 4 && Number(existingInd.relation) === 1) handleDivorcedWifeSeparation(existingInd);
              else if (Number(existingInd.gender) === 2 && Number(existingInd.marital) === 3 && !wasWidow) widowCandidates.push(existingInd);
            });

            // Remove only members of this family that were deleted from the form
            state.individuals = state.individuals.filter(i =>
              String(i.formNo) !== String(fNo) || keptIds.has(String(i.id))
            );
          } else {
            state.individuals.forEach(i => { if (String(i.formNo) === String(fNo)) i.branch = famBranch; });
          }

          // Merge head individual in place & deduplicate any duplicate head/nationalId within the same formNo
          const headId = existingHeadInd ? existingHeadInd.id : generateUniqueId();
          const headGender = Number(savedFam.gender) === 2 ? 2 : 1;
          const headMarital = savedFam.marital || existingHeadInd?.marital || 2;
          const headDob = famDob || existingHeadInd?.dob || '';
          const headFields = {
            id: headId, formNo: fNo, branch: famBranch, relCode: 0, relation: 0, nationalId: nid,
            fullName: savedFam.head, mobile: savedFam.mobile || '', gender: headGender, dob: headDob,
            age: calcAgeFromDob(headDob) ?? (existingHeadInd?.age || 0), marital: headMarital,
            enrolled: existingHeadInd?.enrolled ?? 1, eduLevel: savedFam.eduStatus,
            specCode: savedFam.specCode || existingHeadInd?.specCode || '',
            work: savedFam.work, jobCode: savedFam.jobCode, hasDiff: savedFam.hasDiff,
            diffType: savedFam.diffType, diffOther: savedFam.diffOther,
            isAbroad: savedFam.isAbroad, abroadCountry: savedFam.abroadCountry
          };
          let syncedHeadInd = existingHeadInd;
          if (syncedHeadInd) {
            Object.assign(syncedHeadInd, headFields);
          } else {
            syncedHeadInd = headFields;
            state.individuals.unshift(syncedHeadInd);
          }
          createdOrUpdatedMembers.push(syncedHeadInd);

          // Deduplicate within the same formNo by id or non-empty nationalId
          const seenFormIds = new Set();
          const seenFormNids = new Set();
          state.individuals = state.individuals.filter(i => {
            if (String(i.formNo) !== String(fNo)) return true;
            const sid = String(i.id);
            const snid = (i.nationalId || '').trim();
            if (seenFormIds.has(sid)) return false;
            if (snid && seenFormNids.has(snid)) return false;
            seenFormIds.add(sid);
            if (snid) seenFormNids.add(snid);
            return true;
          });

          syncFemaleToWomenSection(syncedHeadInd);
          syncFamilyHeadToAbroad(savedFam);
          syncDifficultyToInjured(syncedHeadInd, false);
          syncFamilyLocalCounts(fNo);
          for (const wCand of widowCandidates) await maybePromoteWidowToHead(wCand, fNo);

          reqSheetName = 'Families'; reqSection = 'الأسر'; reqTargetId = savedFam.id;
          reqNewData = Object.assign({}, savedFam, { extraUpserts: [{ sheetName: 'Individuals', records: createdOrUpdatedMembers }] });
          cloudUpserts.push({ sheetName: 'Families', records: [savedFam] });
          cloudUpserts.push({ sheetName: 'Individuals', records: createdOrUpdatedMembers });
        } else if (currentFormCtx.type === 'individual') {
          const nidRes = validateNationalId(data.nationalId, false);
          if (!nidRes.ok) { err.textContent = nidRes.msg; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const nid = nidRes.nid;
          const oldIndNid = currentFormCtx.item ? (currentFormCtx.item.nationalId || '').trim() : '';
          const fNo = toEnglishDigits(data.formNo || '').trim();
          const decInd = findDeceasedByNationalId(nid);
          if (decInd) { err.textContent = `تعذر الحفظ: صاحب رقم الهوية (${nid}) مسجل مسبقاً في سجل الشهداء والمتوفين باسم: ${decInd.name}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

          // قفل منع التكرار عند حفظ فرد جديد/معدل
          if (nid) {
            const dupNid = state.individuals.find(i =>
              toEnglishDigits(i.nationalId || '').trim() === nid &&
              (!currentFormCtx.item || String(i.id) !== String(currentFormCtx.item.id))
            );
            if (dupNid) {
              err.textContent = `يوجد تكرار في بيانات الفرد [${data.fullName.trim()} / ${nid}]، يرجى إزالة التكرار قبل الحفظ`;
              err.classList.remove('hidden');
              err.scrollIntoView({ behavior: 'smooth', block: 'center' });
              return;
            }
          }

          const indNormName = normalizeCompoundName(data.fullName || '');
          if (fNo && indNormName) {
            const dupName = state.individuals.find(i =>
              String(i.formNo) === String(fNo) &&
              normalizeCompoundName(i.fullName || i.name || '') === indNormName &&
              (!currentFormCtx.item || String(i.id) !== String(currentFormCtx.item.id))
            );
            if (dupName) {
              err.textContent = `يوجد تكرار في بيانات الفرد [${data.fullName.trim()}]، يرجى إزالة التكرار قبل الحفظ`;
              err.classList.remove('hidden');
              err.scrollIntoView({ behavior: 'smooth', block: 'center' });
              return;
            }
          }
          // فحص اكتمال البيانات الأساسية للفرد (الجنس، صلة القرابة، الحالة الاجتماعية لمن هم 16 سنة فأكثر)
          const indMissingPersons = [];
          const indMissingElements = [];
          let indFirstMissingEl = null;

          const addIndMissing = (personName, missingLabel, el) => {
            if (!el) return;
            highlightFieldAsMissing(el);
            indMissingElements.push(el);
            if (!indFirstMissingEl) indFirstMissingEl = el;
            let p = indMissingPersons.find(x => x.name === personName);
            if (!p) {
              p = { name: personName, missingFields: [] };
              indMissingPersons.push(p);
            }
            if (!p.missingFields.includes(missingLabel)) {
              p.missingFields.push(missingLabel);
            }
          };

          const indPersonName = (data.fullName || '').trim() || 'الفرد';

          // الجنس
          const indGenderEl = document.querySelector('#modal-form select[name="gender"]');
          const indGenderVal = (indGenderEl?.value ?? data.gender ?? '').trim();
          const indGenderTxt = indGenderEl?.options[indGenderEl.selectedIndex]?.text || '';
          if (!indGenderVal || (indGenderVal !== '1' && indGenderVal !== '2') || indGenderTxt.includes('اختر')) {
            addIndMissing(indPersonName, 'الجنس', indGenderEl);
          }

          // صلة القرابة برب الأسرة
          const indRelEl = document.querySelector('#modal-form select[name="relation"]');
          const indRelVal = (indRelEl?.value ?? data.relation ?? '').trim();
          const indRelTxt = indRelEl?.options[indRelEl.selectedIndex]?.text || '';
          if (!indRelVal || indRelVal === '' || isNaN(Number(indRelVal)) || indRelTxt.includes('اختر')) {
            addIndMissing(indPersonName, 'صلة القرابة برب الأسرة', indRelEl);
          }

          // الحالة الاجتماعية لمن عمره 16 فأكثر
          const indDobVal = (data.dob || '').trim();
          const indCalcAgeVal = calcAgeFromDob(indDobVal);
          const indAgeVal = indCalcAgeVal !== null ? indCalcAgeVal : Number(data.age || 0);

          if (indAgeVal >= 16) {
            const indMarEl = document.querySelector('#modal-form select[name="marital"]');
            const indMarVal = (indMarEl?.value ?? data.marital ?? '').trim();
            const indMarTxt = indMarEl?.options[indMarEl.selectedIndex]?.text || '';
            if (!indMarVal || indMarVal === '' || indMarVal === '0' || isNaN(Number(indMarVal)) || indMarTxt.includes('اختر')) {
              addIndMissing(indPersonName, 'الحالة الاجتماعية (16 سنة فأكثر)', indMarEl);
            }
          }

          if (indMissingPersons.length > 0) {
            const decision = await showCompletenessWarningModal(indMissingPersons, indFirstMissingEl);
            if (decision === 'complete') {
              if (indFirstMissingEl) {
                indFirstMissingEl.focus();
                indFirstMissingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
              return;
            } else if (decision === 'cancel') {
              clearHighlightedMissingFields(indMissingElements);
              closeModalEl('modal-form');
              return;
            } else if (decision === 'save_anyway') {
              clearHighlightedMissingFields(indMissingElements);
            }
          }

          const parentFam = state.families.find(f => String(f.formNo) === String(fNo));
          const resolvedBranch = (data.branch || '').trim() || (parentFam ? (parentFam.branch || '') : '');
          const indDob = (data.dob || '').trim();
          const calcAge = calcAgeFromDob(indDob);
          const isAbroadVal = Number(data.isAbroad) === 1 ? 1 : 0;
          const abroadCountryVal = isAbroadVal === 1 ? (data.abroadCountry || '').trim() : '';
          const indPayload = {
            formNo: fNo, branch: resolvedBranch, nationalId: nid, fullName: data.fullName.trim(),
            mobile: (data.mobile || '').trim(),
            relation: data.relation !== '' ? Number(data.relation) : 2, gender: Number(data.gender) || 1,
            marital: data.marital ? Number(data.marital) : '', isAbroad: isAbroadVal, abroadCountry: abroadCountryVal,
            dob: indDob, age: calcAge !== null ? calcAge : (Number(data.age) || 0),
            eduLevel: Number(data.eduLevel) || 1, specCode: data.specCode || '',
            work: Number(data.work) || 2, jobCode: data.jobCode || '', hasDiff: Number(data.hasDiff) || 2,
            diffType: data.diffOther ? 7 : 0, diffOther: data.diffOther || ''
          };
          let targetIndObj = currentFormCtx.item;
          const prevMarital = targetIndObj ? Number(targetIndObj.marital) : '';
          if (targetIndObj) {
            reqType = 'update';
            reqOldData = JSON.parse(JSON.stringify(targetIndObj));
            if (oldIndNid && nid && oldIndNid !== nid) cascadeNationalIdUpdate(oldIndNid, nid);
            Object.assign(targetIndObj, indPayload);
          } else {
            reqType = 'create';
            targetIndObj = Object.assign({ id: generateUniqueId(), relCode: indPayload.relation, enrolled: 1 }, indPayload);
            state.individuals.unshift(targetIndObj);
          }
          syncFemaleToWomenSection(targetIndObj);
          syncIndividualToAbroad(targetIndObj);
          syncDifficultyToInjured(targetIndObj, false);
          const isOriginalHeadOfFam = parentFam && (
            (parentFam.nationalId && parentFam.nationalId === nid) ||
            (targetIndObj && (state.individuals || []).find(i => String(i.formNo) === String(fNo) && Number(i.relation) === 0 && String(i.id) === String(targetIndObj.id))) ||
            (parentFam.head && normalizeArabic(parentFam.head) === normalizeArabic(indPayload.fullName))
          );

          const prevRelationVal = document.querySelector('#modal-form select[name="relation"]')?.dataset?.prevRel;

          if (indPayload.relation === 0) {
            if (isOriginalHeadOfFam) {
              parentFam.head = indPayload.fullName;
              parentFam.nationalId = indPayload.nationalId;
              parentFam.mobile = indPayload.mobile;
              if (indDob) parentFam.dob = indDob;
              cloudUpserts.push({ sheetName: 'Families', records: [parentFam] });
            } else {
              const okSep = await askConfirm('فصل وتكوين أسرة مستقلة', `هل تريد فصل ${indPayload.fullName} في استمارة أسرة مستقلة جديدة ليكون رب الأسرة فيها؟`);
              if (okSep) {
                const createdFam = await separateMemberToNewFamily({
                  memberData: indPayload,
                  oldFormNo: fNo,
                  parentFam,
                  targetIndObj,
                  cloudUpserts
                });
                if (createdFam) indPayload.formNo = createdFam.formNo;
              } else {
                const prevRel = (prevRelationVal !== '0' && prevRelationVal !== undefined && prevRelationVal !== null && prevRelationVal !== '')
                  ? Number(prevRelationVal)
                  : (targetIndObj?.relation && Number(targetIndObj.relation) !== 0 ? Number(targetIndObj.relation) : 2);
                indPayload.relation = prevRel;
                indPayload.relCode = prevRel;
              }
            }
          }
          if (Number(targetIndObj.gender) === 2 && Number(targetIndObj.marital) === 4 && Number(targetIndObj.relation) === 1) handleDivorcedWifeSeparation(targetIndObj);
          else if (Number(targetIndObj.gender) === 2 && Number(targetIndObj.marital) === 3 && prevMarital !== 3) await maybePromoteWidowToHead(targetIndObj, fNo);
          syncFamilyLocalCounts(fNo);
          reqSheetName = 'Individuals'; reqSection = 'الأفراد'; reqTargetId = targetIndObj.id; reqNewData = JSON.parse(JSON.stringify(targetIndObj));
          cloudUpserts.push({ sheetName: 'Individuals', records: [targetIndObj] });
        } else if (currentFormCtx.type === 'deceased') {
          const nidRes = validateNationalId(data.nationalId, false);
          if (!nidRes.ok) { err.textContent = nidRes.msg; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

          // فحص الازدواجية في المصابين والأسرى والشهداء/المتوفين بالهوية أو بالاسم الرباعي المطابق
          const dupCheck = typeof checkDeceasedDuplicate === 'function'
            ? checkDeceasedDuplicate(data.name, nidRes.nid || data.nationalId, currentFormCtx.item)
            : { blocked: false };
          if (dupCheck.blocked) {
            err.textContent = dupCheck.message;
            err.classList.remove('hidden');
            err.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }

          const oldNid = (currentFormCtx.item && currentFormCtx.item.id) ? (currentFormCtx.item.nationalId || '').trim() : '';
          const decPayload = { recNo: (data.recNo || '').trim(), status: (data.status || 'شهيد').trim(), name: (data.name || '').trim(), nationalId: nidRes.nid, date: (data.date || '').trim(), place: (data.place || '').trim(), desc: (data.desc || '').trim() };
          let targetDec;
          if (currentFormCtx.item && currentFormCtx.item.id) {
            reqType = 'update'; reqOldData = JSON.parse(JSON.stringify(currentFormCtx.item));
            if (oldNid && nidRes.nid && oldNid !== nidRes.nid) cascadeNationalIdUpdate(oldNid, nidRes.nid);
            Object.assign(currentFormCtx.item, decPayload);
            targetDec = currentFormCtx.item;
          } else {
            reqType = 'create';
            if (currentFormCtx.item && currentFormCtx.item._fromInjuredId) {
              state.injured = (state.injured || []).filter(x => String(x.id) !== String(currentFormCtx.item._fromInjuredId));
            }
            if (currentFormCtx.item && currentFormCtx.item._fromIndId) {
              state.individuals = (state.individuals || []).filter(x => String(x.id) !== String(currentFormCtx.item._fromIndId));
            }
            const newId = generateUniqueId();
            const nextDecRecNo = Math.max(0, ...(state.deceased || []).map(m => Number(m.recNo) || 0)) + 1;
            if (!decPayload.recNo) decPayload.recNo = String(nextDecRecNo);
            targetDec = Object.assign({ id: newId }, decPayload);
            state.deceased.unshift(targetDec);
          }
          handleDeceasedIndividual(targetDec);
          if (typeof syncOrphansFromRecords === 'function') {
            try { syncOrphansFromRecords(false); } catch (e) { console.warn(e); }
          }
          reqSheetName = 'Deceased'; reqSection = 'شهداء'; reqTargetId = targetDec.id; reqNewData = JSON.parse(JSON.stringify(targetDec));
          cloudUpserts.push({ sheetName: 'Deceased', records: [targetDec] });
        } else if (currentFormCtx.type === 'injured' || currentFormCtx.type === 'prisoner') {
          const nidRes = validateNationalId(data.nationalId, false);
          if (!nidRes.ok) { err.textContent = nidRes.msg; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const decInj = findDeceasedByNationalId(nidRes.nid);
          if (decInj) { err.textContent = `تعذر الحفظ: صاحب رقم الهوية (${nidRes.nid}) مسجل مسبقاً في سجل الشهداء والمتوفين باسم: ${decInj.name}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const oldNid = currentFormCtx.item ? (currentFormCtx.item.nationalId || '').trim() : '';
          const defaultInjStatus = currentFormCtx.type === 'prisoner' ? 'أسير' : 'مصاب';
          let autoRecNo = (data.recNo || '').trim();
          if (currentFormCtx.type === 'prisoner') {
            const prisCount = (state.injured || []).filter(m => normalizeArabic(m.status || m.state || '').includes('اسير')).length;
            autoRecNo = currentFormCtx.item ? (currentFormCtx.item.recNo || prisCount) : (prisCount + 1);
          } else if (currentFormCtx.type === 'injured') {
            const injCount = (state.injured || []).filter(m => !normalizeArabic(m.status || m.state || '').includes('اسير')).length;
            autoRecNo = currentFormCtx.item ? (currentFormCtx.item.recNo || injCount) : (injCount + 1);
          }
          const injPayload = {
            recNo: autoRecNo,
            status: currentFormCtx.type === 'prisoner' ? 'أسير' : (data.status || defaultInjStatus).trim(),
            name: (data.name || '').trim(),
            nationalId: nidRes.nid,
            date: (data.date || '').trim(),
            place: (data.place || '').trim(),
            desc: (data.desc || '').trim()
          };
          let targetInj;
          if (currentFormCtx.item) {
            reqType = 'update'; reqOldData = JSON.parse(JSON.stringify(currentFormCtx.item));
            if (oldNid && nidRes.nid && oldNid !== nidRes.nid) cascadeNationalIdUpdate(oldNid, nidRes.nid);
            Object.assign(currentFormCtx.item, injPayload);
            targetInj = currentFormCtx.item;
          } else {
            reqType = 'create';
            const newId = (typeof generateUniqueId === 'function') ? generateUniqueId() : (Math.max(0, ...(state.injured || []).map(m => Number(m.id) || 0)) + 1);
            targetInj = Object.assign({ id: newId }, injPayload);
            state.injured.push(targetInj);
          }
          if (currentFormCtx.type === 'prisoner') resequencePrisoners();
          if (currentFormCtx.type === 'injured') resequenceInjured();
          syncInjuredToIndividual(targetInj);
          reqSheetName = 'Injured'; reqSection = currentFormCtx.type === 'prisoner' ? 'الأسرى' : 'المصابين'; reqTargetId = targetInj.id; reqNewData = JSON.parse(JSON.stringify(targetInj));
          cloudUpserts.push({ sheetName: 'Injured', records: [targetInj] });
        } else if (currentFormCtx.type === 'orphan') {
          const nidRes = validateNationalId(data.nationalId, false);
          if (!nidRes.ok) { err.textContent = nidRes.msg; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const calcAge = data.dob ? calcAgeFromDob(toEnglishDigits(data.dob)) : (currentFormCtx.item?.age ?? '');
          const orpPayload = {
            recNo: (data.recNo || '').trim(),
            formNo: (data.formNo || '').trim(),
            branch: (data.branch || '').trim(),
            fullName: (data.fullName || '').trim(),
            nationalId: nidRes.nid,
            dob: (data.dob || '').trim(),
            age: calcAge !== null && calcAge !== undefined ? String(calcAge) : '',
            gender: (data.gender || '1').trim(),
            orphanType: (data.orphanType || 'يتيم الأب').trim(),
            deceasedId: (data.deceasedId || '').trim(),
            deceasedName: (data.deceasedName || '').trim(),
            deathCause: (data.deathCause || 'شهيد').trim(),
            deathDate: (data.deathDate || '').trim(),
            guardianName: (data.guardianName || '').trim(),
            guardianRel: (data.guardianRel || 'الأم').trim(),
            guardianWomanId: (data.guardianWomanId || '').trim(),
            mobile: toEnglishDigits(data.mobile || '').trim(),
            eduStage: (data.eduStage || 'ابتدائي').trim(),
            sponsorshipStatus: (data.sponsorshipStatus || 'غير مكفول').trim(),
            sponsorName: (data.sponsorName || '').trim(),
            sponsorshipAmount: toEnglishDigits(data.sponsorshipAmount || '').trim(),
            healthNotes: (data.healthNotes || '').trim(),
            adultStatus: (data.adultStatus || '').trim(),
            sourceIndId: currentFormCtx.item?.sourceIndId || ''
          };
          let targetOrp;
          if (currentFormCtx.item) {
            reqType = 'update'; reqOldData = JSON.parse(JSON.stringify(currentFormCtx.item));
            Object.assign(currentFormCtx.item, orpPayload);
            targetOrp = currentFormCtx.item;
          } else {
            reqType = 'create';
            const newId = generateUniqueId();
            const nextOrpRecNo = Math.max(0, ...(state.orphans || []).map(o => Number(o.recNo) || 0)) + 1;
            if (!orpPayload.recNo) orpPayload.recNo = String(nextOrpRecNo);
            targetOrp = Object.assign({ id: newId }, orpPayload);
            state.orphans.unshift(targetOrp);
          }
          reqSheetName = 'Orphans'; reqSection = 'الأيتام'; reqTargetId = targetOrp.id; reqNewData = JSON.parse(JSON.stringify(targetOrp));
          cloudUpserts.push({ sheetName: 'Orphans', records: [targetOrp] });
        } else if (currentFormCtx.type === 'woman') {
          const nidRes = validateNationalId(data.nationalId, false);
          if (!nidRes.ok) { err.textContent = nidRes.msg; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const womDup = (state.women || []).find(w => nidRes.nid && (w.nationalId || '').trim() === nidRes.nid && (!currentFormCtx.item || String(w.id) !== String(currentFormCtx.item.id)));
          if (womDup) { err.textContent = `رقم الهوية (${nidRes.nid}) مسجل مسبقاً للسيدة: ${womDup.name}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const oldNid = currentFormCtx.item ? (currentFormCtx.item.nationalId || '').trim() : '';
          const womPayload = { name: (data.name || '').trim(), nationalId: nidRes.nid, status: (data.status || 'ارملة').trim(), notes: (data.notes || '').trim() };
          let targetWom;
          if (currentFormCtx.item) {
            reqType = 'update'; reqOldData = JSON.parse(JSON.stringify(currentFormCtx.item));
            if (oldNid && nidRes.nid && oldNid !== nidRes.nid) cascadeNationalIdUpdate(oldNid, nidRes.nid);
            Object.assign(currentFormCtx.item, womPayload);
            targetWom = currentFormCtx.item;
          } else {
            reqType = 'create';
            targetWom = Object.assign({ id: generateUniqueId() }, womPayload);
            state.women.unshift(targetWom);
          }
          syncWomanToIndividuals(targetWom, false);
          reqSheetName = 'Women'; reqSection = 'سيدات'; reqTargetId = targetWom.id; reqNewData = JSON.parse(JSON.stringify(targetWom));
          cloudUpserts.push({ sheetName: 'Women', records: [targetWom] });
        } else if (currentFormCtx.type === 'abroad') {
          const nidRes = validateNationalId(data.nationalId, false);
          if (!nidRes.ok) { err.textContent = nidRes.msg; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const abrNid = nidRes.nid;
          const decAbr = findDeceasedByNationalId(abrNid);
          if (decAbr) { err.textContent = `تعذر الحفظ: صاحب رقم الهوية (${abrNid}) مسجل مسبقاً في سجل الشهداء والمتوفين باسم: ${decAbr.name}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const abrDup = (state.abroad || []).find(a => abrNid && (a.nationalId || '').trim() === abrNid && (!currentFormCtx.item || String(a.id) !== String(currentFormCtx.item.id)));
          if (abrDup) { err.textContent = `رقم الهوية (${abrNid}) مسجل مسبقاً في خارج البلاد باسم: ${abrDup.name}`; err.classList.remove('hidden'); err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const abrNameTrim = (data.name || '').trim();
          const abrBranchVal = (data.branch || '').trim();
          const oldNid = currentFormCtx.item ? (currentFormCtx.item.nationalId || '').trim() : '';
          const recNoVal = Number(data.recNo) || getNextAbroadRecNo();
          const abrPayload = { recNo: recNoVal, branch: abrBranchVal, name: abrNameTrim, nationalId: abrNid, gender: Number(data.gender) === 2 ? 2 : 1, country: (data.country || '').trim() };
          let targetAbr;
          if (currentFormCtx.item) {
            reqType = 'update'; reqOldData = JSON.parse(JSON.stringify(currentFormCtx.item));
            if (oldNid && abrNid && oldNid !== abrNid) cascadeNationalIdUpdate(oldNid, abrNid);
            Object.assign(currentFormCtx.item, abrPayload);
            targetAbr = currentFormCtx.item;
          } else {
            reqType = 'create';
            targetAbr = Object.assign({ id: generateUniqueId() }, abrPayload);
            state.abroad.unshift(targetAbr);
          }
          syncAbroadToLinkedRecords(targetAbr);
          reqSheetName = 'Abroad'; reqSection = 'خارج البلاد'; reqTargetId = targetAbr.id; reqNewData = JSON.parse(JSON.stringify(targetAbr));
          cloudUpserts.push({ sheetName: 'Abroad', records: [targetAbr] });
        }

        deduplicateIndividualsState();
        state.modCount++;
        await saveStateToDB();
        const restoreScrollY = savedModalScrollY !== null ? savedModalScrollY : (window.scrollY || window.pageYOffset || 0);
        closeModalEl('modal-form');

        if (state.isAdmin) {
          sendAdminBundleToCloud(cloudUpserts, []);
        } else if (reqSheetName && reqNewData) {
          const reqObj = {
            id: 'REQ-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            requestType: reqType,
            section: reqSection,
            sheetName: reqSheetName,
            targetId: String(reqTargetId),
            submittedBy: 'مستخدم ميداني',
            submittedAt: new Date().toISOString(),
            status: 'pending',
            oldData: reqOldData,
            newData: reqNewData
          };
          const extraUpserts = [];
          cloudUpserts.forEach(u => {
            const otherRecords = (u.records || []).filter(r => !(u.sheetName === reqSheetName && String(r.id) === String(reqTargetId)));
            if (otherRecords.length > 0) {
              extraUpserts.push({ sheetName: u.sheetName, records: otherRecords });
            }
          });
          state.localUnapprovedEdits.push({
            requestId: reqObj.id,
            submittedAt: reqObj.submittedAt,
            sheetName: reqSheetName,
            targetId: reqTargetId,
            newData: reqNewData,
            extraUpserts: extraUpserts
          });
          saveLocalQueues();
          sendSilentRequestToCloud(reqObj);
        }

        refreshAll();
        if (!document.body.classList.contains('modal-open')) {
          requestAnimationFrame(() => window.scrollTo(0, restoreScrollY));
        }
        showToast('تم حفظ البيانات بنجاح');
        if (reqSheetName === 'Deceased' && reqType === 'create' && reqNewData) {
          const matchedChildren = findChildrenOfDeceased(reqNewData).filter(({ ind }) => !isOrphanAlreadyRecorded(ind));
          if (matchedChildren.length) {
            const namesPreview = matchedChildren.map(c => `${c.ind.fullName} (${c.age} سنة)`).join('، ');
            const okAddOrp = await askConfirm('تم العثور على أبناء أقل من 18 عاماً', `تم العثور على ${matchedChildren.length} من الأبناء في سجل الأفراد: ${namesPreview}. هل تريد إضافتهم فوراً إلى شاشة الأيتام؟`);
            if (okAddOrp) {
              const newOrps = matchedChildren.map(({ ind, age }) => {
                const rec = buildOrphanFromMatch(reqNewData, ind, age);
                state.orphans.unshift(rec);
                return rec;
              });
              state.modCount++;
              await saveStateToDB();
              if (state.isAdmin) sendAdminBundleToCloud([{ sheetName: 'Orphans', records: newOrps }], []);
              refreshAll();
              showToast(`تمت إضافة ${newOrps.length} يتيم/ة إلى شاشة الأيتام`);
            }
          }
        }
      });

      function getActiveTabFilteredCount() {
        const map = {
          families: 'f-result-count',
          individuals: 'i-result-count',
          special: 's-result-count',
          education: 'e-result-count',
          housing: 'h-result-count',
          work: 'w-result-count',
          women: 'wom-result-count',
          deceased: 'dec-result-count',
          orphans: 'orp-result-count',
          injured: 'inj-result-count',
          prisoners: 'pris-result-count',
          abroad: 'a-result-count'
        };
        const elId = map[state.activeTab];
        if (elId) {
          const el = document.getElementById(elId);
          if (el) {
            const n = Number(toEnglishDigits(el.textContent).trim());
            if (Number.isFinite(n)) return n;
          }
        }
        return 0;
      }

      document.getElementById('btn-print-scope-close')?.addEventListener('click', () => closeModalEl('modal-print-scope'));
      document.getElementById('btn-print-scope-cancel')?.addEventListener('click', () => closeModalEl('modal-print-scope'));

      document.getElementById('btn-print-current-page')?.addEventListener('click', () => {
        closeModalEl('modal-print-scope');
        setTimeout(() => window.print(), 120);
      });

      document.getElementById('btn-print-all-filtered')?.addEventListener('click', () => {
        closeModalEl('modal-print-scope');
        const tabViewKeyMap = {
          families: 'fView', individuals: 'iView', special: 'sView', education: 'eView',
          housing: 'hView', work: 'wView', women: 'womView', deceased: 'decView',
          orphans: 'orpView', injured: 'injView', prisoners: 'prisView', abroad: 'aView'
        };
        const tabPageKeyMap = {
          families: 'fPage', individuals: 'iPage', special: 'sPage', education: 'ePage',
          housing: 'hPage', work: 'wPage', women: 'womPage', deceased: 'decPage',
          orphans: 'orpPage', injured: 'injPage', prisoners: 'prisPage', abroad: 'aPage'
        };
        const vKey = tabViewKeyMap[state.activeTab];
        const pKey = tabPageKeyMap[state.activeTab];
        const prevView = vKey ? state[vKey] : null;
        const prevPage = pKey ? state[pKey] : 1;
        const totalFiltered = getActiveTabFilteredCount();

        state.pageSize = Math.max(20, totalFiltered || 10000);
        if (vKey) state[vKey] = 'table';
        if (pKey) state[pKey] = 1;
        renderActiveTabOnly();

        const restoreAfterPrint = () => {
          state.pageSize = 20;
          if (vKey && prevView) state[vKey] = prevView;
          if (pKey) state[pKey] = prevPage;
          renderActiveTabOnly();
          window.onafterprint = null;
        };
        window.onafterprint = restoreAfterPrint;
        setTimeout(() => window.print(), 150);
      });
      document.getElementById('ms-close')?.addEventListener('click', () => closeModalEl('modal-sync'));
      document.getElementById('ms-export-json')?.addEventListener('click', async () => {
        if (!state.isAdmin) return;
        const fCount = state.families.length;
        const iCount = state.individuals.length;
        if (!(await askConfirm('تنزيل نسخة احتياطية', `سيتم تنزيل نسخة احتياطية كاملة (${fCount} أسرة و${iCount} فرد) بصيغة JSON. هل تريد المتابعة؟`))) return;
        closeModalEl('modal-sync');
        const payload = {
          appName: 'سجل الأسر والأفراد', version: '3.0', exportDate: new Date().toISOString(),
          families: state.families, individuals: state.individuals, abroad: state.abroad,
          women: state.women, deceased: state.deceased, injured: state.injured, orphans: state.orphans, excludedOrphanIds: state.excludedOrphanIds,
          branches: state.branches, jobs: state.jobs, specs: state.specs, diffs: state.diffs,
          maps: { rel: MAP_REL, housingType: MAP_HOUSING_TYPE, tenure: MAP_TENURE, housingNat: MAP_HOUSING_NAT, housingCond: MAP_HOUSING_COND, aidType: MAP_AID_TYPE, eduLevel: MAP_EDU_LEVEL, enrolled: MAP_ENROLLED, diffCat: MAP_DIFF_CAT }
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `master_backup_${new Date().toISOString().slice(0, 10)}.json`; a.click();
        URL.revokeObjectURL(url);
        closeModalEl('modal-sync');
        showToast('تم تنزيل النسخة الاحتياطية بنجاح');
      });

      document.getElementById('ms-import-json')?.addEventListener('change', (e) => {
        if (!state.isAdmin) return;
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (ev) => {
          try {
            const parsed = JSON.parse(ev.target.result);
            if (Array.isArray(parsed.families) || Array.isArray(parsed.individuals)) {
              const fCount = Array.isArray(parsed.families) ? parsed.families.length : 0;
              const iCount = Array.isArray(parsed.individuals) ? parsed.individuals.length : 0;
              const ok = await askConfirm('استعادة نسخة احتياطية', `سيتم استبدال البيانات الحالية بمحتوى الملف (${fCount} أسرة، ${iCount} فرد). هل تريد المتابعة؟`);
              if (!ok) { e.target.value = ''; return; }
              applyLoadedData(parsed);
              state.modCount++;
              await saveStateToStorage();
              const dictList = [];
              ['branches', 'jobs', 'specs', 'diffs'].forEach(cat => {
                const d = state[cat] || {};
                Object.keys(d).forEach(code => dictList.push({ category: cat, code, label: d[code] }));
              });
              sendAdminBundleToCloud([
                { sheetName: 'Families', records: state.families },
                { sheetName: 'Individuals', records: state.individuals },
                { sheetName: 'Abroad', records: state.abroad },
                { sheetName: 'Women', records: state.women },
                { sheetName: 'Deceased', records: state.deceased },
                { sheetName: 'Injured', records: state.injured },
                { sheetName: 'Orphans', records: state.orphans }
              ], [], dictList);
              refreshAll();
              closeModalEl('modal-sync');
              showToast(`تمت استعادة البيانات بنجاح (${fCount} أسرة، ${iCount} فرد)`);
            } else {
              showToast('ملف غير صالح: يجب أن يحتوي الملف على مصفوفة أسر أو أفراد');
            }
          } catch (err) {
            showToast('خطأ في قراءة ملف JSON أو الملف تالف');
          }
          e.target.value = '';
        };
        reader.readAsText(file);
      });
    }

    // History API Back Button Handler for Mobile Browsers
    function setupMobileBackButtonGuard() {
      let lastBackTime = 0;
      let allowExit = false;
      try { window.history.pushState({ appGuard: true }, '', location.href); } catch(e) {}

      window.addEventListener('popstate', () => {
        if (allowExit) return;

        // 1. Check open floating action menu
        const gMenu = document.getElementById('global-action-menu');
        if (gMenu && !gMenu.classList.contains('hidden')) {
          gMenu.classList.add('hidden');
          try { window.history.pushState({ appGuard: true }, '', location.href); } catch(e) {}
          return;
        }

        // 2. Check any open modal (topmost priority)
        const modalIds = ['modal-confirm', 'modal-print-scope', 'modal-dir-add', 'modal-pin', 'welcomeModal', 'modal-form', 'modal-family-detail', 'modal-sync', 'mobileMoreMenuModal', 'jh-nav-menu-modal'];
        const openModalId = modalIds.find(id => {
          const el = document.getElementById(id);
          return el && !el.classList.contains('hidden');
        });
        if (openModalId) {
          closeModalEl(openModalId);
          try { window.history.pushState({ appGuard: true }, '', location.href); } catch(e) {}
          return;
        }

        // 3. If in a sub-tab, return to dashboard
        if (state.activeTab !== 'dashboard') {
          switchTab('dashboard');
          try { window.history.pushState({ appGuard: true }, '', location.href); } catch(e) {}
          return;
        }

        // 4. On dashboard: double press within 2 seconds to exit
        const now = Date.now();
        if (now - lastBackTime < 2000) {
          allowExit = true;
          window.history.back();
        } else {
          lastBackTime = now;
          showToast('اضغط مرة أخرى للخروج من التطبيق');
          try { window.history.pushState({ appGuard: true }, '', location.href); } catch(e) {}
        }
      });
    }

    // Boot / Init
    async function init() {
      console.time('⚡ إجمالي وقت تشغيل وبدء التطبيق (App Boot Total)');

      console.time('⏳ 1. تهيئة المظهر والروابط والأحداث (Theme & Events)');
      try {
        initTheme();
      } catch (err) {
        console.error('Error in initTheme:', err);
      }

      try {
        applyAppIcon(getSavedAppIcon());
      } catch (err) {
        console.error('Error in applyAppIcon:', err);
      }

      try {
        setupMobileBackButtonGuard();
      } catch (err) {
        console.error('Error in setupMobileBackButtonGuard:', err);
      }

      // 1. تفعيل جميع أزرار الواجهة والتبويبات في البداية فوراً حتى لو حدث خطأ في البيانات أو السحابة
      try {
        bindEvents();
      } catch (err) {
        console.error('Error in bindEvents:', err);
      }

      try {
        loadAdminSession();
        updateRoleUI();
      } catch (err) {
        console.error('Error in loadAdminSession / updateRoleUI:', err);
      }
      console.timeEnd('⏳ 1. تهيئة المظهر والروابط والأحداث (Theme & Events)');

      // 2. تحميل البيانات المحلية مع حماية كاملة من السجلات التالفة
      console.time('⏳ 2. تحميل البيانات من الذاكرة (Storage & IndexedDB)');
      try {
        await loadStateFromStorage();
        const prevCount = (state.individuals || []).length;
        const dedupRes = deduplicateIndividualsState();
        const hasRemoved = (dedupRes && dedupRes.removedCount > 0) || ((state.individuals || []).length < prevCount);
        if (hasRemoved) {
          state.modCount++;
          await saveStateToStorage();
          const delIds = (dedupRes && dedupRes.deletedIds && dedupRes.deletedIds.length) ? dedupRes.deletedIds : [];
          if (state.isAdmin && delIds.length) {
            sendAdminBundleToCloud([], [{ sheetName: 'Individuals', ids: delIds }]);
          }
        }
      } catch (err) {
        console.error('Error in loadStateFromStorage / deduplicateIndividualsState:', err);
      }
      console.timeEnd('⏳ 2. تحميل البيانات من الذاكرة (Storage & IndexedDB)');

      try {
        upgradeSearchableComboboxes(document);
      } catch (err) {
        console.error('Error in upgradeSearchableComboboxes:', err);
      }

      // 3. تحديث واجهة الجداول والبطاقات والإحصائيات
      console.time('⏳ 3. رسم واجهة التبويب النشط والبطاقات (Render Active Tab & KPIs)');
      try {
        refreshAll();
      } catch (err) {
        console.error('Error in refreshAll:', err);
      }
      console.timeEnd('⏳ 3. رسم واجهة التبويب النشط والبطاقات (Render Active Tab & KPIs)');

      console.timeEnd('⚡ إجمالي وقت تشغيل وبدء التطبيق (App Boot Total)');

      // 4. مزامنة تلقائية مع السحابة عند الفتح مع حماية try/catch
      try {
        if (getGasUrl() && navigator.onLine) {
          syncFromCloud(false).catch(err => console.error('Error in syncFromCloud background:', err));
        }
      } catch (err) {
        console.error('Error in syncFromCloud:', err);
      }

      try {
        checkOnboarding();
      } catch (err) {
        console.error('Error in checkOnboarding:', err);
      }
    }

    window.addEventListener('DOMContentLoaded', init);
