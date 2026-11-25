    function decodeBranch(code) {
      if (!code || code === '0') return '—';
      const c = String(code).trim();
      return (state.branches && state.branches[c]) || c;
    }

    function matchesBranch(itemBranch, filterBranch) {
      if (!filterBranch) return true;
      const fStr = String(filterBranch).trim();
      if (!fStr) return true;
      const iStr = String(itemBranch ?? '').trim();
      if (!iStr) return false;
      if (iStr === fStr) return true;
      const decI = decodeBranch(iStr);
      const decF = decodeBranch(fStr);
      if (decI === decF) return true;
      const normDecI = normalizeArabic(decI);
      const normDecF = normalizeArabic(decF);
      if (normDecI === normDecF) return true;
      const normI = normalizeArabic(iStr);
      const normF = normalizeArabic(fStr);
      if (normI === normDecF || normDecI === normF || normI === normF) return true;
      return false;
    }

    function decodeJob(code) {
      if (!code || code === '0') return 'غير محدد';
      return state.jobs[String(code)] || ('كود ' + code);
    }

    function decodeSpec(code) {
      if (!code || code === '0' || code === '—') return '—';
      if (state.specs && state.specs[String(code)]) return state.specs[String(code)];
      if (isNaN(Number(code))) return String(code);
      return 'تخصص ' + code;
    }

    function extractDiffFields(item) {
      const hasDiff = Number(item.hasDiff) === 1;
      if (!hasDiff) return { diffType: 'لا يوجد', diffDesc: '—' };
      let typeStr = '';
      if (item.diffType && MAP_DIFF_CAT[item.diffType]) typeStr = MAP_DIFF_CAT[item.diffType];
      else if (item.diffType && typeof item.diffType === 'string' && isNaN(Number(item.diffType))) typeStr = item.diffType;
      else if (item.diffOther && state.diffs && state.diffs[String(item.diffOther)]) typeStr = state.diffs[String(item.diffOther)];
      else typeStr = 'صعوبة صحية';

      let descStr = '';
      if (item.diffOther && (!state.diffs || !state.diffs[String(item.diffOther)]) && String(item.diffOther) !== '0') descStr = String(item.diffOther).trim();
      else if (item.diffDesc) descStr = String(item.diffDesc).trim();
      else if (item.diffNotes) descStr = String(item.diffNotes).trim();
      if (!descStr || descStr === typeStr) descStr = '—';
      return { diffType: typeStr, diffDesc: descStr };
    }

    function decodeDiff(hasDiff, diffType, diffOther) {
      if (String(hasDiff) !== '1') return 'لا يوجد';
      if (String(diffType) === '7' && diffOther && state.diffs[String(diffOther)]) return state.diffs[String(diffOther)];
      const base = MAP_DIFF_CAT[diffType] || 'أخرى';
      if (diffOther && state.diffs[String(diffOther)]) return state.diffs[String(diffOther)];
      if (diffOther && String(diffOther).trim() && String(diffOther) !== '0') return String(diffOther).trim();
      return base;
    }

    function getAllDiffOptions() {
      const baseCategories = ['سمعية / نطق', 'بصرية', 'حركية', 'ذهنية', 'نفسية', 'متعددة'];
      const set = new Set(baseCategories);
      if (state.diffs && typeof state.diffs === 'object') {
        Object.values(state.diffs).forEach(v => {
          if (v && typeof v === 'string' && v.trim() && v.trim() !== 'لا يوجد') set.add(v.trim());
        });
      }
      if (Array.isArray(state.families)) {
        state.families.forEach(f => {
          if (String(f.hasDiff) === '1') { const d = decodeDiff(f.hasDiff, f.diffType, f.diffOther); if (d && d !== 'لا يوجد') set.add(d); }
        });
      }
      if (Array.isArray(state.individuals)) {
        state.individuals.forEach(i => {
          if (String(i.hasDiff) === '1') { const d = decodeDiff(i.hasDiff, i.diffType, i.diffOther); if (d && d !== 'لا يوجد') set.add(d); }
        });
      }
      set.add('أخرى');
      const otherList = Array.from(set).filter(x => !baseCategories.includes(x) && x !== 'أخرى').sort((a, b) => a.localeCompare(b, 'ar'));
      return [...baseCategories, ...otherList, 'أخرى'];
    }

    function syncInjuredToIndividual(inj) {
      if (!inj) return;
      const rawNid = toEnglishDigits(String(inj.nationalId || inj.idNum || inj.nid || '')).trim();
      const res = validateNationalId(rawNid, false);
      const cleanNid = (res.ok && res.nid && res.nid.length === 9) ? res.nid : '';
      if (!cleanNid) { delete inj.sourceIndId; return; }
      inj.nationalId = cleanNid;
      let ind = (state.individuals || []).find(i => String(i.nationalId ?? '').trim() === cleanNid);
      if (ind) {
        inj.sourceIndId = ind.id;
      } else {
        const newInd = {
          id: generateUniqueId(), formNo: '—', branch: inj.branch || '', relCode: '', relation: '',
          nationalId: cleanNid, fullName: String(inj.name || inj.fullName || '').trim(),
          gender: 1, marital: '', dob: '', age: null, enrolled: 1, eduLevel: '',
          specCode: '', work: 2, jobCode: '', hasDiff: 1, diffType: 7,
          diffOther: String(inj.status ?? '').trim() === 'مصاب' ? '6' : '', isAbroad: 0, abroadCountry: ''
        };
        state.individuals.unshift(newInd);
        inj.sourceIndId = newInd.id;
      }
    }

    function getInjuredBadgeHtml(ind) {
      if (!ind) return '';
      const indNid = String(ind.nationalId ?? '').trim();
      const injRec = (state.injured || []).find(x =>
        String(x.sourceIndId) === String(ind.id) ||
        (indNid && String(x.nationalId || x.idNum || x.nid || '').trim() === indNid)
      );
      if (!injRec) return '';
      if (injRec.isHealed) {
        return '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold shrink-0">تم الشفاء</span>';
      }
      if (injRec.isFreed) {
        return '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 text-[11px] font-semibold shrink-0">محرر</span>';
      }
      const st = String(injRec.status || injRec.state || 'مصاب').trim();
      const cls = st === 'أسير'
        ? 'bg-purple-50 text-purple-700 border-purple-200'
        : (st === 'مريض' ? 'bg-sky-50 text-sky-700 border-sky-200' : 'bg-amber-50 text-amber-700 border-amber-200');
      return `<span class="inline-flex items-center px-2 py-0.5 rounded-full ${cls} border text-[11px] font-medium shrink-0">${escapeHtml(st)}</span>`;
    }

    function syncDifficultyToInjured(personObj, isFam = false) {
      if (!personObj || Number(personObj.hasDiff) !== 1) return;
      if (String(personObj.diffOther || '').trim() !== '6') return;
      const pNid = String(personObj.nationalId ?? '').trim();
      const pName = String(isFam ? personObj.head : (personObj.fullName || personObj.name || '')).trim();
      if (!pName) return;
      const already = (state.injured || []).some(x =>
        (pNid && String(x.nationalId || x.idNum || x.nid || '').trim() === pNid) ||
        (!isFam && personObj.id && String(x.sourceIndId) === String(personObj.id))
      );
      if (already) return;
      const newId = generateUniqueId();
      const nextRecNo = Math.max(0, ...(state.injured || []).map(x => Number(toEnglishDigits(String(x.recNo || ''))) || 0)) + 1;
      const newInj = {
        id: newId, recNo: String(nextRecNo), status: 'مصاب', name: pName, nationalId: pNid,
        date: new Date().toISOString().slice(0, 10), place: '', desc: 'ترحيل تلقائي من الصعوبات (جريح)'
      };
      if (!isFam && personObj.id) newInj.sourceIndId = personObj.id;
      state.injured.unshift(newInj);
      syncInjuredToIndividual(newInj);
    }

    const OPEN_DICT_CATS = {
      branches: { label: 'الفروع', getMap: () => state.branches },
      jobs: { label: 'طبيعة العمل / المهن', getMap: () => state.jobs },
      specs: { label: 'التخصصات العلمية', getMap: () => state.specs },
      diffs: { label: 'تفاصيل الصعوبات', getMap: () => state.diffs }
    };

    let pendingInlineAddTarget = null;
    let pendingInlineAddCatKey = null;

    function openInlineAddModal(catKey, selectEl) {
      if (!state.isAdmin) return;
      const cat = OPEN_DICT_CATS[catKey];
      if (!cat) return;
      pendingInlineAddCatKey = catKey;
      pendingInlineAddTarget = selectEl;
      document.getElementById('mda-title').textContent = `إضافة بند جديد إلى: ${cat.label}`;
      const inp = document.getElementById('mda-input');
      inp.value = '';
      openModalEl('modal-dir-add');
      setTimeout(() => inp.focus(), 50);
    }

    async function saveInlineDictItem() {
      if (!state.isAdmin) return;
      const cat = OPEN_DICT_CATS[pendingInlineAddCatKey];
      if (!cat) return;
      const rawLabel = document.getElementById('mda-input').value.trim();
      if (!rawLabel) return;
      const map = cat.getMap();
      const normNew = normalizeArabic(rawLabel);

      const existingEntry = Object.entries(map).find(([, v]) => normalizeArabic(v) === normNew);
      if (existingEntry) {
        const [exCode, exLabel] = existingEntry;
        if (pendingInlineAddTarget) pendingInlineAddTarget.value = exCode;
        closeModalEl('modal-dir-add');
        showToast(`البند "${exLabel}" موجود مسبقاً وتم اختياره تلقائياً`);
        return;
      }

      const ok = await askConfirm('تأكيد إضافة بند جديد', `هل تريد إضافة "${rawLabel}" إلى قائمة ${cat.label}؟`);
      if (!ok) return;

      const maxCode = Object.keys(map).reduce((m, k) => {
        const n = Number(k);
        return Number.isFinite(n) ? Math.max(m, n) : m;
      }, 0);
      const newCode = String(maxCode + 1);
      map[newCode] = rawLabel;
      state.modCount++;
      closeModalEl('modal-dir-add');
      await saveStateToStorage();

      if (getGasUrl() && navigator.onLine) {
        callGasPost({
          action: 'upsert',
          token: state.adminToken,
          sheetName: 'Dictionaries',
          category: pendingInlineAddCatKey,
          code: newCode,
          label: rawLabel
        }).catch(() => {});
      }

      const attrMap = {
        branches: ['select[name="branch"]'],
        jobs: ['select[name="jobCode"]', 'select[data-m="jobCode"]'],
        specs: ['select[name="specCode"]', 'select[data-m="specCode"]'],
        diffs: ['select[name="diffOther"]', 'select[data-m="diffOther"]']
      };
      (attrMap[pendingInlineAddCatKey] || []).forEach(sel => {
        document.querySelectorAll('#mf-fields ' + sel).forEach(s => {
          const opt = document.createElement('option');
          opt.value = newCode;
          opt.textContent = rawLabel;
          s.appendChild(opt);
        });
      });
      if (pendingInlineAddTarget) { pendingInlineAddTarget.value = newCode; syncComboboxDisplay(pendingInlineAddTarget); }
      populateDropdowns();
      populateWorkFilter();
      showToast(`تمت إضافة "${rawLabel}" إلى ${cat.label}`);
    }

    let currentFormCtx = null;

    function buildOptions(mapObj, selectedVal, emptyLabel = '— اختر —') {
      return `<option value="">${emptyLabel}</option>` + Object.entries(mapObj).map(([k, v]) =>
        `<option value="${escapeHtml(k)}" ${String(selectedVal) === String(k) ? 'selected' : ''}>${escapeHtml(v)}</option>`
      ).join('');
    }

    function syncComboboxDisplay(selectEl) {
      if (!selectEl) return;
      const selOpt = selectEl.options[selectEl.selectedIndex];
      const val = selectEl.value;
      if (selectEl._scInput) {
        selectEl._scInput.value = (val && selOpt) ? selOpt.textContent : '';
      }
      if (selectEl._csLabel) {
        selectEl._csLabel.textContent = selOpt ? selOpt.textContent : '— اختر —';
      }
    }

    const activeComboboxRegistry = new Set();
    let comboboxGlobalClickBound = false;

    function cleanupModalComboboxes(container = document.getElementById('mf-fields'), clearHtml = true) {
      const targetContainer = container;
      activeComboboxRegistry.forEach(entry => {
        const isOrphaned = !entry.wrap || !document.body.contains(entry.wrap);
        const isInContainer = targetContainer && targetContainer.contains(entry.wrap);
        if (isOrphaned || isInContainer || !targetContainer) {
          if (entry.dropdown && entry.dropdown.parentNode) {
            entry.dropdown.remove();
          }
          if (entry.sel) {
            entry.sel._scInput = null;
            entry.sel._csLabel = null;
            delete entry.sel.dataset.scUpgraded;
          }
          activeComboboxRegistry.delete(entry);
        } else if (entry.dropdown) {
          entry.dropdown.classList.add('hidden');
        }
      });

      // Remove any lingering or orphaned .app-select-dropdown from document.body
      document.querySelectorAll('.app-select-dropdown').forEach(dd => {
        let hasActiveWrap = false;
        activeComboboxRegistry.forEach(entry => {
          if (entry.dropdown === dd && entry.wrap && document.body.contains(entry.wrap)) {
            hasActiveWrap = true;
          }
        });
        if (!hasActiveWrap || (targetContainer && targetContainer.id === 'mf-fields' && clearHtml)) {
          dd.remove();
        } else {
          dd.classList.add('hidden');
        }
      });

      if (targetContainer && clearHtml) targetContainer.innerHTML = '';
    }

    function isSearchableSelectEl(sel) {
      const id = sel.id || '';
      const name = sel.getAttribute('name') || '';
      const dataM = sel.dataset.m || '';
      return ['f-branch', 'i-branch', 'orp-branch', 'w-job'].includes(id) ||
        ['formNo', 'branch', 'jobCode', 'specCode', 'diffOther'].includes(name) ||
        ['jobCode', 'specCode', 'diffOther'].includes(dataM);
    }

    function positionFloatingDropdown(anchorEl, dropdownEl) {
      const r = anchorEl.getBoundingClientRect();
      dropdownEl.style.position = 'fixed';
      dropdownEl.style.zIndex = '9999';
      dropdownEl.style.left = Math.max(8, r.left) + 'px';
      dropdownEl.style.width = Math.max(120, Math.min(r.width, window.innerWidth - 16)) + 'px';
      dropdownEl.style.right = 'auto';
      const spaceBelow = window.innerHeight - r.bottom;
      if (spaceBelow < 210 && r.top > spaceBelow) {
        dropdownEl.style.top = 'auto';
        dropdownEl.style.bottom = (window.innerHeight - r.top + 4) + 'px';
      } else {
        dropdownEl.style.bottom = 'auto';
        dropdownEl.style.top = (r.bottom + 4) + 'px';
      }
    }

    function upgradeSearchableComboboxes(root = document) {
      if (!root) return;
      if (!comboboxGlobalClickBound) {
        comboboxGlobalClickBound = true;
        document.addEventListener('click', (e) => {
          activeComboboxRegistry.forEach(entry => {
            if (!document.body.contains(entry.wrap)) {
              if (entry.dropdown && entry.dropdown.parentNode) entry.dropdown.remove();
              if (entry.sel) {
                entry.sel._scInput = null;
                entry.sel._csLabel = null;
              }
              activeComboboxRegistry.delete(entry);
              return;
            }
            if (!entry.wrap.contains(e.target) && !entry.dropdown.contains(e.target)) {
              entry.dropdown.classList.add('hidden');
              syncComboboxDisplay(entry.sel);
              if (entry.refreshClearBtn) entry.refreshClearBtn();
            }
          });
        });
        window.addEventListener('scroll', () => {
          activeComboboxRegistry.forEach(entry => {
            if (entry.dropdown && !entry.dropdown.classList.contains('hidden')) {
              entry.dropdown.classList.add('hidden');
              syncComboboxDisplay(entry.sel);
              if (entry.refreshClearBtn) entry.refreshClearBtn();
            }
          });
        }, { passive: true, capture: true });
      }

      let selects = [];
      if (root.tagName === 'SELECT') {
        if (!root.hasAttribute('data-no-custom') || root.getAttribute('data-no-custom') !== '1') {
          selects = [root];
        }
      } else if (typeof root.querySelectorAll === 'function') {
        selects = Array.from(root.querySelectorAll('select:not([data-no-custom="1"])'));
      }

      selects.forEach(sel => {
        if (sel.dataset.scUpgraded === '1') {
          syncComboboxDisplay(sel);
          return;
        }
        if (sel.previousElementSibling && (sel.previousElementSibling.classList.contains('app-combobox-wrap') || sel.previousElementSibling.querySelector('.app-combobox-input') || sel.previousElementSibling.querySelector('.app-select-trigger'))) {
          sel.dataset.scUpgraded = '1';
          syncComboboxDisplay(sel);
          return;
        }
        sel.dataset.scUpgraded = '1';
        sel.classList.add('hidden');

        const searchable = isSearchableSelectEl(sel);
        const firstOpt = sel.options[0];
        const placeholderText = (firstOpt && firstOpt.value === '') ? firstOpt.textContent : 'اكتب للبحث...';

        if (!sel.parentNode) return;

        const wrap = document.createElement('div');
        const selCls = sel.className.replace(/\bhidden\b/g, '').trim();
        const isCompact = selCls.includes('pg-select') || selCls.includes('w-28') || selCls.includes('w-32') || selCls.includes('w-36');
        wrap.className = 'app-combobox-wrap relative ' + (isCompact ? 'shrink-0 min-w-[115px] max-w-[185px]' : 'flex-1 min-w-0 w-full');

        const dropdown = document.createElement('div');
        dropdown.className = 'app-select-dropdown hidden fixed max-h-56 overflow-y-auto py-1 text-right';
        dropdown.style.zIndex = '9999';

        sel.parentNode.insertBefore(wrap, sel);

        if (searchable) {
          const input = document.createElement('input');
          input.type = 'text';
          input.autocomplete = 'off';
          input.placeholder = placeholderText;
          input.className = 'app-combobox-input w-full px-3 py-1.5 pl-7 text-xs sm:text-sm font-normal focus:outline-none focus:ring-2 focus:ring-sky-500';

          const clearBtn = document.createElement('button');
          clearBtn.type = 'button';
          clearBtn.tabIndex = -1;
          clearBtn.setAttribute('aria-label', 'مسح');
          clearBtn.className = 'absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-sm leading-none cursor-pointer hidden';
          clearBtn.textContent = '×';

          wrap.appendChild(input);
          wrap.appendChild(clearBtn);
          document.body.appendChild(dropdown);
          sel._scInput = input;

          const refreshClearBtn = () => {
            clearBtn.classList.toggle('hidden', !input.value.trim());
          };

          const renderDropdown = (query = '') => {
            const qNorm = normalizeArabic(query);
            const opts = Array.from(sel.options);
            const filtered = opts.filter(o => !qNorm || normalizeArabic(o.textContent).includes(qNorm));
            if (!filtered.length) {
              dropdown.innerHTML = '<div class="px-3 py-2 text-xs text-slate-400">لا توجد نتائج مطابقة</div>';
            } else {
              dropdown.innerHTML = filtered.slice(0, 80).map(o => {
                const isSel = String(o.value) === String(sel.value);
                return `<button type="button" data-sc-val="${escapeHtml(o.value)}" class="w-full px-3 py-1.5 text-xs font-normal text-right hover:bg-sky-50 transition cursor-pointer flex items-center justify-between ${isSel ? 'bg-sky-50/80 text-sky-800' : 'text-slate-700'}"><span>${escapeHtml(o.textContent)}</span>${isSel ? '<span class="text-sky-600 text-[10px]">✓</span>' : ''}</button>`;
              }).join('');
            }
            dropdown.classList.remove('hidden');
          };

          syncComboboxDisplay(sel);
          refreshClearBtn();

          input.addEventListener('focus', () => {
            activeComboboxRegistry.forEach(other => {
              if (other.wrap !== wrap) other.dropdown.classList.add('hidden');
            });
            positionFloatingDropdown(input, dropdown);
            renderDropdown('');
            input.select();
          });

          input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const firstBtn = dropdown.querySelector('button[data-sc-val]');
              if (firstBtn) firstBtn.click();
            } else if (e.key === 'Escape') {
              dropdown.classList.add('hidden');
            }
          });

          input.addEventListener('input', () => {
            refreshClearBtn();
            positionFloatingDropdown(input, dropdown);
            renderDropdown(input.value);
            if (!input.value.trim() && sel.value !== '') {
              sel.value = '';
              sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
          });

          clearBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            input.value = '';
            sel.value = '';
            refreshClearBtn();
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            dropdown.classList.add('hidden');
            input.focus();
          });

          dropdown.addEventListener('click', (e) => {
            const itemBtn = e.target.closest('[data-sc-val]');
            if (!itemBtn) return;
            e.stopPropagation();
            sel.value = itemBtn.dataset.scVal;
            syncComboboxDisplay(sel);
            refreshClearBtn();
            dropdown.classList.add('hidden');
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          });

          activeComboboxRegistry.add({ wrap, sel, dropdown, refreshClearBtn });
        } else {
          const trigger = document.createElement('button');
          trigger.type = 'button';
          trigger.className = 'app-select-trigger w-full px-3 py-1.5 text-xs sm:text-sm font-normal flex items-center justify-between gap-2 text-right cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500';

          const lblSpan = document.createElement('span');
          lblSpan.className = 'truncate text-slate-800';
          const chevSpan = document.createElement('span');
          chevSpan.className = 'text-sky-600 text-[10px] shrink-0';
          chevSpan.textContent = '▾';

          trigger.appendChild(lblSpan);
          trigger.appendChild(chevSpan);
          wrap.appendChild(trigger);
          document.body.appendChild(dropdown);
          sel._csLabel = lblSpan;

          const renderCustomOpts = () => {
            const opts = Array.from(sel.options);
            dropdown.innerHTML = opts.map(o => {
              const isSel = String(o.value) === String(sel.value);
              return `<button type="button" data-sc-val="${escapeHtml(o.value)}" class="w-full px-3 py-1.5 text-xs font-normal text-right hover:bg-sky-50 transition cursor-pointer flex items-center justify-between ${isSel ? 'bg-sky-50/80 text-sky-800' : 'text-slate-700'}"><span class="truncate">${escapeHtml(o.textContent)}</span>${isSel ? '<span class="text-sky-600 text-[10px]">✓</span>' : ''}</button>`;
            }).join('');
          };

          syncComboboxDisplay(sel);

          trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const willOpen = dropdown.classList.contains('hidden');
            activeComboboxRegistry.forEach(other => {
              if (other.wrap !== wrap) other.dropdown.classList.add('hidden');
            });
            if (willOpen) {
              positionFloatingDropdown(trigger, dropdown);
              renderCustomOpts();
              dropdown.classList.remove('hidden');
            } else {
              dropdown.classList.add('hidden');
            }
          });

          dropdown.addEventListener('click', (e) => {
            const itemBtn = e.target.closest('[data-sc-val]');
            if (!itemBtn) return;
            e.stopPropagation();
            sel.value = itemBtn.dataset.scVal;
            syncComboboxDisplay(sel);
            dropdown.classList.add('hidden');
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          });

          activeComboboxRegistry.add({ wrap, sel, dropdown, refreshClearBtn: null });
        }
      });
    }


    function createMemberRowHTML(m = {}) {
      const isHeadRow = (m.relation !== undefined && m.relation !== null && m.relation !== '' && Number(m.relation) === 0);
      const curRel = (m.relation !== undefined && m.relation !== null && m.relation !== '') ? m.relation : 2;
      return `<div class="member-row p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 relative" data-ind-id="${escapeHtml(m.id || '')}">
        <div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
          <span class="text-xs text-blue-800">بيانات فرد</span>
          <button type="button" class="btn-remove-member text-xs text-rose-600 hover:underline">إزالة الفرد</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div><label class="text-[11px]">الاسم رباعي *</label><input data-m="fullName" value="${escapeHtml(m.fullName || '')}" required class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs" /></div>
          <div><label class="text-[11px]">رقم الهوية</label><input data-m="nationalId" value="${escapeHtml(m.nationalId || '')}" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs num" /></div>
          <div><label class="text-[11px]">العلاقة برب الأسرة</label><select data-m="relation" data-prev-rel="${escapeHtml(curRel)}" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs">${buildOptions(MAP_REL, curRel, 'اختر')}</select></div>
          <div><label class="text-[11px]">الجنس</label><select data-m="gender" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"><option value="1" ${m.gender == 1 ? 'selected' : ''}>ذكر</option><option value="2" ${m.gender == 2 ? 'selected' : ''}>أنثى</option></select></div>
          <div><label class="text-[11px]">الحالة الاجتماعية</label><select data-m="marital" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs">${buildOptions(MAP_MARITAL, normalizeMaritalValue(m.marital, m.relation), 'اختر')}</select></div>
          <div><label class="text-[11px]">تاريخ الميلاد</label><input type="date" data-m="dob" value="${escapeHtml(m.dob || '')}" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs num" /></div>
          <div><label class="text-[11px]">العمر</label><input type="number" data-m="age" value="${m.age ?? 0}" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs num" /></div>
          <div><label class="text-[11px]">المستوى التعليمي</label><select data-m="eduLevel" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs">${buildOptions(MAP_EDU_LEVEL, m.eduLevel ?? 1, 'اختر')}</select></div>
          <div><label class="text-[11px]">التخصص</label><div class="flex items-center gap-1 mt-0.5"><select data-m="specCode" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs">${buildOptions(state.specs, m.specCode || '', 'لا يوجد')}</select><button type="button" data-inline-add="specs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] shrink-0 cursor-pointer">+</button></div></div>
          <div><label class="text-[11px]">العمل</label><select data-m="work" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"><option value="2" ${m.work != 1 ? 'selected' : ''}>لا يعمل</option><option value="1" ${m.work == 1 ? 'selected' : ''}>يعمل</option></select></div>
          <div><label class="text-[11px]">طبيعة العمل</label><div class="flex items-center gap-1 mt-0.5"><select data-m="jobCode" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs">${buildOptions(state.jobs, m.jobCode || '', 'غير محدد')}</select><button type="button" data-inline-add="jobs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] shrink-0 cursor-pointer">+</button></div></div>
          <div><label class="text-[11px]">صعوبة صحية؟</label><select data-m="hasDiff" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"><option value="2" ${m.hasDiff != 1 ? 'selected' : ''}>لا</option><option value="1" ${m.hasDiff == 1 ? 'selected' : ''}>نعم</option></select></div>
          <div><label class="text-[11px]">تفاصيل الصعوبة</label><div class="flex items-center gap-1 mt-0.5"><select data-m="diffOther" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs">${buildOptions(state.diffs, m.diffOther || '', 'لا يوجد')}</select><button type="button" data-inline-add="diffs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] shrink-0 cursor-pointer">+</button></div></div>
          <div class="member-abroad-field ${isHeadRow ? 'hidden' : ''}"><label class="text-[11px]">مقيم خارج البلاد؟</label><select data-m="isAbroad" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"><option value="0" ${Number(m.isAbroad) !== 1 ? 'selected' : ''}>لا</option><option value="1" ${Number(m.isAbroad) === 1 ? 'selected' : ''}>نعم</option></select></div>
          <div class="member-abroad-field ${isHeadRow ? 'hidden' : ''}"><label class="text-[11px]">البلد</label><input data-m="abroadCountry" value="${escapeHtml(m.abroadCountry || '')}" placeholder="اسم الدولة..." class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs" /></div>
        </div>
      </div>`;
    }

    function checkDeceasedDuplicate(name, nationalId, currentItem = null) {
      const normNid = typeof toEnglishDigits === 'function' ? toEnglishDigits(String(nationalId || '')).trim() : String(nationalId || '').trim();
      const rawName = String(name || '').trim();
      const normName = normalizeCompoundName(rawName);

      // إذا كانت العملية تحويلاً معتمداً من مصاب/أسير أو فرد، أو تعديلاً لنفس السجل، لا تعتبر ازدواجية
      const fromInjId = currentItem && currentItem._fromInjuredId ? String(currentItem._fromInjuredId) : null;
      const fromIndId = currentItem && currentItem._fromIndId ? String(currentItem._fromIndId) : null;
      const editingDecId = currentItem && currentItem.id ? String(currentItem.id) : null;

      const isMatch = (item) => {
        if (!item) return false;
        const itemNid = typeof toEnglishDigits === 'function' ? toEnglishDigits(String(item.nationalId || item.nid || '')).trim() : String(item.nationalId || item.nid || '').trim();
        // 1. فحص رقم الهوية إذا توفر في الطرفين
        if (normNid && itemNid) {
          return normNid === itemNid;
        }
        // 2. فحص الاسم الرباعي المطابق في حال عدم توفر الهوية لدى أحدهما
        if (normName) {
          const itemRaw = String(item.name || item.fullName || '').trim();
          const itemNorm = normalizeCompoundName(itemRaw);
          if (itemNorm && normName === itemNorm) {
            return true;
          }
        }
        return false;
      };

      // 1. فحص قائمة المصابين والأسرى (المخزنة في state.injured)
      const matchedInjured = (state.injured || []).find(item => {
        if (fromInjId && String(item.id) === fromInjId) return false;
        return isMatch(item);
      });

      if (matchedInjured) {
        const st = typeof normalizeArabic === 'function' ? normalizeArabic(matchedInjured.status || matchedInjured.state || '') : String(matchedInjured.status || '');
        const listName = st.includes('اسير') ? 'الأسرى' : 'المصابين';
        return {
          blocked: true,
          listName: listName,
          matchedRecord: matchedInjured,
          message: `تنبيه: هذا الشخص مسجل مسبقاً في قائمة [${listName}]. لمنع ازدواجية البيانات، يرجى الذهاب إلى بطاقته هناك والضغط على زر (تحويل إلى شهيد / متوفي) لنقل بياناته وتحديث حالة أسرته تلقائياً.`
        };
      }

      // 2. فحص قائمة الشهداء / المتوفين
      const matchedDeceased = (state.deceased || []).find(item => {
        if (editingDecId && String(item.id) === editingDecId) return false;
        return isMatch(item);
      });

      if (matchedDeceased) {
        return {
          blocked: true,
          listName: 'الشهداء/المتوفين',
          matchedRecord: matchedDeceased,
          message: `تنبيه: هذا الشخص مسجل مسبقاً في سجل الشهداء والمتوفين باسم: ${matchedDeceased.name}`
        };
      }

      return { blocked: false };
    }
    window.checkDeceasedDuplicate = checkDeceasedDuplicate;

    function openEntityForm(type, item = null) {
      currentFormCtx = { type, item };
      const title = document.getElementById('mf-title');
      const fields = document.getElementById('mf-fields');
      const err = document.getElementById('mf-error');
      err.classList.add('hidden');

      if (type === 'family') {
        title.textContent = item ? `تعديل الاستمارة الشاملة رقم ${item.formNo}` : 'إضافة استمارة أسرة شاملة';
        const nextFormNo = item ? '' : String(Math.max(0, ...(state.families || []).map(f => Number(toEnglishDigits(String(f.formNo || ''))) || 0)) + 1);
        const d = item || {
          formNo: nextFormNo, branch: '', dob: '', owner: '', head: '', gender: 1, marital: 2, address: '', floors: 1, neighborhood: '', mobile: '', nationalId: '',
          units: 1, membersCount: 1, males: 0, females: 0, housingType: 2, tenure: 1, housingNature: 1,
          housingCondition: 1, aid: 2, aidType: 0, cashSource: 0, inkindSource: 0, edu: 1, eduStatus: 4,
          work: 1, workPlace: 1, jobCode: '', income: 0, hasDiff: 2, diffType: 0, diffOther: ''
        };
        const existingHeadForForm = item ? state.individuals.find(i => isHeadIndividualOfFamily(i, item)) : null;
        const headGenderVal = Number(d.gender ?? existingHeadForForm?.gender) === 2 ? 2 : 1;
        const headMaritalVal = Number(normalizeMaritalValue(d.marital !== undefined && d.marital !== '' ? d.marital : existingHeadForForm?.marital) || 2);
        const linkedMembers = item ? sortMembersByAgeDesc(state.individuals.filter(i => String(i.formNo) === String(item.formNo) && Number(i.relation) !== 0)) : [];

        fields.className = 'space-y-4';
        fields.innerHTML = `
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 class="text-xs text-blue-800 border-b border-slate-200 pb-1.5">1. البيانات الأساسية والمبنى</h4>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div><label class="text-xs">رقم الاستمارة *</label><input name="formNo" value="${escapeHtml(d.formNo)}" required class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm num" /></div>
              <div><label class="text-xs">الفرع (يُعمم تلقائياً على جميع أفراد الأسرة)</label><div class="flex items-center gap-1 mt-1"><select name="branch" class="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm">${buildOptions(state.branches, d.branch || '', '— اختر الفرع —')}</select><button type="button" data-inline-add="branches" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
              <div><label class="text-xs">رقم الهوية (رب الأسرة)</label><input name="nationalId" value="${escapeHtml(d.nationalId)}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm num" /></div>
              <div class="sm:col-span-2"><label class="text-xs">اسم رب الأسرة *</label><input name="head" value="${escapeHtml(d.head)}" required class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm" /></div>
              <div><label class="text-xs">تاريخ الميلاد (رب الأسرة)</label><input type="date" name="dob" value="${escapeHtml(d.dob && d.dob !== '11/11/1111' ? String(d.dob).slice(0, 10) : '')}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm num" /></div>
              <div><label class="text-xs">الجنس (رب الأسرة)</label><select name="gender" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm"><option value="1" ${headGenderVal !== 2 ? 'selected' : ''}>ذكر</option><option value="2" ${headGenderVal === 2 ? 'selected' : ''}>أنثى</option></select></div>
              <div><label class="text-xs">الحالة الاجتماعية (رب الأسرة)</label><select name="marital" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm"><option value="1" ${headMaritalVal === 1 ? 'selected' : ''}>أعزب / عزباء</option><option value="2" ${headMaritalVal === 2 ? 'selected' : ''}>متزوج / متزوجة</option><option value="3" ${headMaritalVal === 3 ? 'selected' : ''}>أرمل / أرملة</option><option value="4" ${headMaritalVal === 4 ? 'selected' : ''}>مطلق / مطلقة</option></select></div>
              <div><label class="text-xs">الجوال</label><input name="mobile" value="${escapeHtml(d.mobile)}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm num" /></div>
              <div><label class="text-xs">اسم صاحب المبنى</label><input name="owner" value="${escapeHtml(d.owner)}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm" /></div>
              <div><label class="text-xs">اسم الحي</label><input name="neighborhood" value="${escapeHtml(d.neighborhood)}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm" /></div>
              <div class="sm:col-span-2"><label class="text-xs">عنوان المبنى</label><input name="address" value="${escapeHtml(d.address)}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm" /></div>
              <div><label class="text-xs">عدد الطوابق</label><input type="number" name="floors" value="${d.floors || 1}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm num" /></div>
              <div><label class="text-xs">الأسر في الوحدة</label><input type="number" name="units" value="${d.units || 1}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm num" /></div>
              <div><label class="text-xs">عدد أفراد العائلة</label><input type="number" name="membersCount" value="${d.membersCount || 1}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm num" /></div>
              <div><label class="text-xs">رب الأسرة خارج البلاد؟</label><select name="isAbroad" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm"><option value="0" ${Number(d.isAbroad ?? d.headIsAbroad) !== 1 ? 'selected' : ''}>لا</option><option value="1" ${Number(d.isAbroad ?? d.headIsAbroad) === 1 ? 'selected' : ''}>نعم</option></select></div>
              <div><label class="text-xs">البلد</label><input name="abroadCountry" value="${escapeHtml(d.abroadCountry || d.headAbroadCountry || '')}" placeholder="اسم الدولة..." class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm" /></div>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 class="text-xs text-blue-800 border-b border-slate-200 pb-1.5">2. بيانات السكن والمساعدات</h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div><label class="text-xs">نوع السكن</label><select name="housingType" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(MAP_HOUSING_TYPE, d.housingType, 'اختر')}</select></div>
              <div><label class="text-xs">حيازة السكن</label><select name="tenure" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(MAP_TENURE, d.tenure, 'اختر')}</select></div>
              <div><label class="text-xs">طبيعة السكن</label><select name="housingNature" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(MAP_HOUSING_NAT, d.housingNature, 'اختر')}</select></div>
              <div><label class="text-xs">حالة السكن</label><select name="housingCondition" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(MAP_HOUSING_COND, d.housingCondition, 'اختر')}</select></div>
              <div><label class="text-xs">المساعدات</label><select name="aid" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"><option value="1" ${d.aid == 1 ? 'selected' : ''}>يتلقى مساعدات</option><option value="2" ${d.aid != 1 ? 'selected' : ''}>لا يتلقى</option></select></div>
              <div><label class="text-xs">نوع المساعدات</label><select name="aidType" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(MAP_AID_TYPE, d.aidType, 'لا يوجد')}</select></div>
              <div><label class="text-xs">مصدر النقدية</label><input type="number" name="cashSource" value="${d.cashSource || 0}" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs num" /></div>
              <div><label class="text-xs">مصدر العينية</label><input type="number" name="inkindSource" value="${d.inkindSource || 0}" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs num" /></div>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 class="text-xs text-blue-800 border-b border-slate-200 pb-1.5">3. التعليم والعمل والدخل والصعوبات (لرب الأسرة)</h4>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div><label class="text-xs">الحالة التعليمية</label><select name="eduStatus" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(MAP_EDU_LEVEL, d.eduStatus, 'اختر')}</select></div>
              <div><label class="text-xs">العمل</label><select name="work" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"><option value="1" ${d.work == 1 ? 'selected' : ''}>يعمل</option><option value="2" ${d.work != 1 ? 'selected' : ''}>لا يعمل</option></select></div>
              <div><label class="text-xs">طبيعة العمل</label><div class="flex items-center gap-1 mt-1"><select name="jobCode" class="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(state.jobs, d.jobCode, 'غير محدد')}</select><button type="button" data-inline-add="jobs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
              <div><label class="text-xs">الدخل الشهري (₪)</label><input type="number" name="income" value="${d.income || 0}" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs num" /></div>
              <div><label class="text-xs">صعوبة صحية؟</label><select name="hasDiff" class="w-full mt-1 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"><option value="2" ${d.hasDiff != 1 ? 'selected' : ''}>لا</option><option value="1" ${d.hasDiff == 1 ? 'selected' : ''}>نعم</option></select></div>
              <div><label class="text-xs">تفاصيل الصعوبة</label><div class="flex items-center gap-1 mt-1"><select name="diffOther" class="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs">${buildOptions(state.diffs, d.diffOther, 'لا يوجد')}</select><button type="button" data-inline-add="diffs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-white border border-blue-200 space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-xs text-blue-800">4. أفراد الأسرة</h4>
              <button type="button" id="btn-add-fam-member-row" class="px-3 py-1 rounded-lg btn-modern-action text-xs">+ إضافة فرد للأسرة</button>
            </div>
            <div id="fam-members-list" class="space-y-2.5">${linkedMembers.map(m => createMemberRowHTML(m)).join('')}</div>
          </div>`;

        document.getElementById('btn-add-fam-member-row').onclick = () => {
          const listEl = document.getElementById('fam-members-list');
          listEl.insertAdjacentHTML('beforeend', createMemberRowHTML({}));
          if (listEl.lastElementChild) upgradeSearchableComboboxes(listEl.lastElementChild);
        };
        document.getElementById('fam-members-list').addEventListener('click', (e) => {
          if (e.target.classList.contains('btn-remove-member')) e.target.closest('.member-row').remove();
        });
        document.getElementById('fam-members-list').addEventListener('input', (e) => {
          if (e.target.dataset.m === 'dob') {
            const calc = calcAgeFromDob(e.target.value);
            if (calc !== null) {
              const ageInput = e.target.closest('.member-row').querySelector('[data-m="age"]');
              if (ageInput) ageInput.value = calc;
            }
          }
        });
        document.getElementById('fam-members-list').addEventListener('change', (e) => {
          if (e.target.dataset.m === 'relation') {
            const row = e.target.closest('.member-row');
            const isHead = e.target.value === '0';
            row.querySelectorAll('.member-abroad-field').forEach(el => el.classList.toggle('hidden', isHead));
            if (!isHead && e.target.value !== '') {
              e.target.dataset.prevRel = e.target.value;
            }
          }
        });
      } else if (type === 'special') {
        if (!item || !item.id) return;
        const isFam = item.targetType === 'family';
        const target = isFam ? state.families.find(x => String(x.id) === String(item.id)) : state.individuals.find(x => String(x.id) === String(item.id));
        if (!target) return;
        const personName = isFam ? target.head : target.fullName;
        const curDiffVal = Number(target.hasDiff) === 1 ? decodeDiff(target.hasDiff, target.diffType, target.diffOther) : '';
        const allDiffOpts = getAllDiffOptions();
        if (curDiffVal && curDiffVal !== 'لا يوجد' && !allDiffOpts.includes(curDiffVal)) allDiffOpts.splice(6, 0, curDiffVal);
        const curOtherDesc = (target.diffOther && !state.diffs[String(target.diffOther)] && String(target.diffOther) !== '0') ? target.diffOther : '';

        title.textContent = `تعديل بيانات الصعوبة — ${personName}`;
        fields.className = 'space-y-4';
        fields.innerHTML = `
          <input type="hidden" name="targetType" value="${item.targetType}" />
          <input type="hidden" name="targetId" value="${item.id}" />
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">البيانات الشخصية والأساسية</h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div><span class="text-slate-400 block">الاسم:</span><span class="font-normal text-slate-900">${escapeHtml(personName)}</span></div>
              <div><span class="text-slate-400 block">الصفة:</span><span class="font-normal text-slate-700">${isFam ? 'رب أسرة' : 'فرد من الأسرة'}</span></div>
              <div><span class="text-slate-400 block">رقم الاستمارة:</span><span class="font-normal text-sky-700 num">${escapeHtml(target.formNo)}</span></div>
              <div><span class="text-slate-400 block">الفرع:</span><span class="font-normal text-slate-700">${escapeHtml(decodeBranch(target.branch))}</span></div>
              <div><span class="text-slate-400 block">رقم الهوية:</span><span class="font-normal num text-slate-700">${escapeHtml(target.nationalId || '—')}</span></div>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">بيانات الصعوبة / الحالة الصحية</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label class="text-xs font-normal text-slate-700">هل يعاني من صعوبة أو إعاقة؟ *</label><select name="hasDiff" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal"><option value="1" ${Number(target.hasDiff) === 1 ? 'selected' : ''}>نعم</option><option value="2" ${Number(target.hasDiff) !== 1 ? 'selected' : ''}>لا</option></select></div>
              <div><label class="text-xs font-normal text-slate-700">نوع الصعوبة / الإعاقة</label><select name="diffType" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal"><option value="">— اختر نوع الصعوبة —</option>${allDiffOpts.map(opt => `<option value="${escapeHtml(opt)}" ${opt === curDiffVal ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}</select></div>
              <div class="sm:col-span-2"><label class="text-xs font-normal text-slate-700">وصف / تفاصيل الصعوبة الأخرى</label><input type="text" name="diffOther" value="${escapeHtml(curOtherDesc)}" placeholder="تفاصيل إضافية إن وجدت..." class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal" /></div>
            </div>
          </div>`;
      } else if (type === 'education') {
        if (!item || !item.id) return;
        const isFam = item.targetType === 'family';
        const target = isFam ? state.families.find(x => String(x.id) === String(item.id)) : state.individuals.find(x => String(x.id) === String(item.id));
        if (!target) return;
        const personName = isFam ? target.head : target.fullName;
        const curEdu = isFam ? target.eduStatus : target.eduLevel;
        const curSpec = target.specCode || (isFam ? (state.individuals.find(i => String(i.formNo) === String(target.formNo) && (Number(i.relation) === 0 || i.nationalId === target.nationalId))?.specCode || '') : '');
        title.textContent = `تعديل البيانات التعليمية — ${personName}`;
        fields.className = 'space-y-4';
        fields.innerHTML = `
          <input type="hidden" name="targetType" value="${item.targetType}" />
          <input type="hidden" name="targetId" value="${item.id}" />
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">البيانات الشخصية والأساسية</h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div><span class="text-slate-400 block">الاسم:</span><span class="font-normal text-slate-900">${escapeHtml(personName)}</span></div>
              <div><span class="text-slate-400 block">الصفة:</span><span class="font-normal text-slate-700">${isFam ? 'رب أسرة' : 'فرد من الأسرة'}</span></div>
              <div><span class="text-slate-400 block">رقم الاستمارة:</span><span class="font-normal text-sky-700 num">${escapeHtml(target.formNo)}</span></div>
              <div><span class="text-slate-400 block">الفرع:</span><span class="font-normal text-slate-700">${escapeHtml(decodeBranch(target.branch))}</span></div>
              <div><span class="text-slate-400 block">رقم الهوية:</span><span class="font-normal num text-slate-700">${escapeHtml(target.nationalId || '—')}</span></div>
              <div><span class="text-slate-400 block">العمر:</span><span class="font-normal num text-slate-700">${isFam ? (calcAgeFromDob(target.dob) ?? '—') : (target.age ?? '—')} سنة</span></div>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">بيانات التعليم والتخصص</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label class="text-xs font-normal text-slate-700">المرحلة / المستوى التعليمي *</label><select name="eduLevel" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal">${buildOptions(MAP_EDU_LEVEL, curEdu, '— اختر المرحلة التعليمية —')}</select></div>
              <div><label class="text-xs font-normal text-slate-700">التخصص العلمي</label><div class="flex items-center gap-1 mt-1"><select name="specCode" class="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal">${buildOptions(state.specs || DEFAULT_SPECS, curSpec, '— غير محدد / عام —')}</select><button type="button" data-inline-add="specs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
            </div>
          </div>`;
      } else if (type === 'housing') {
        if (!item || !item.id) return;
        const target = state.families.find(x => String(x.id) === String(item.id));
        if (!target) return;
        title.textContent = `تعديل بيانات السكن — استمارة ${target.head}`;
        fields.className = 'space-y-4';
        fields.innerHTML = `
          <input type="hidden" name="targetId" value="${item.id}" />
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">البيانات الأساسية لرب الأسرة</h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div><span class="text-slate-400 block">اسم رب الأسرة:</span><span class="font-normal text-slate-900">${escapeHtml(target.head)}</span></div>
              <div><span class="text-slate-400 block">رقم الاستمارة:</span><span class="font-normal text-sky-700 num">${escapeHtml(target.formNo)}</span></div>
              <div><span class="text-slate-400 block">الفرع:</span><span class="font-normal text-slate-700">${escapeHtml(decodeBranch(target.branch))}</span></div>
              <div><span class="text-slate-400 block">الحي:</span><span class="font-normal text-slate-700">${escapeHtml(target.neighborhood || '—')}</span></div>
              <div class="sm:col-span-2"><span class="text-slate-400 block">العنوان:</span><span class="font-normal text-slate-700">${escapeHtml(target.address || '—')}</span></div>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">الأوضاع السكنية وطبيعة البناء</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label class="text-xs font-normal text-slate-700">نوع السكن</label><select name="housingType" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal">${buildOptions(MAP_HOUSING_TYPE, target.housingType, '— اختر نوع السكن —')}</select></div>
              <div><label class="text-xs font-normal text-slate-700">حيازة المسكن</label><select name="tenure" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal">${buildOptions(MAP_TENURE, target.tenure, '— اختر الحيازة —')}</select></div>
              <div><label class="text-xs font-normal text-slate-700">طبيعة البناء</label><select name="housingNature" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal">${buildOptions(MAP_HOUSING_NAT, target.housingNature, '— اختر طبيعة البناء —')}</select></div>
              <div><label class="text-xs font-normal text-slate-700">حالة المسكن</label><select name="housingCondition" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal">${buildOptions(MAP_HOUSING_COND, target.housingCondition, '— اختر حالة المسكن —')}</select></div>
              <div><label class="text-xs font-normal text-slate-700">عدد الطوابق</label><input type="number" name="floors" value="${target.floors || 1}" min="1" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal num" /></div>
              <div><label class="text-xs font-normal text-slate-700">الأسر في الوحدة</label><input type="number" name="units" value="${target.units || 1}" min="1" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal num" /></div>
            </div>
          </div>`;
      } else if (type === 'work') {
        if (!item || !item.id) return;
        const isFam = item.targetType === 'family';
        const target = isFam ? state.families.find(x => String(x.id) === String(item.id)) : state.individuals.find(x => String(x.id) === String(item.id));
        if (!target) return;
        const personName = isFam ? target.head : target.fullName;
        title.textContent = `تعديل بيانات العمل والمهنة — ${personName}`;
        fields.className = 'space-y-4';
        fields.innerHTML = `
          <input type="hidden" name="targetType" value="${item.targetType}" />
          <input type="hidden" name="targetId" value="${item.id}" />
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">البيانات الشخصية والأساسية</h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div><span class="text-slate-400 block">الاسم:</span><span class="font-normal text-slate-900">${escapeHtml(personName)}</span></div>
              <div><span class="text-slate-400 block">الصفة:</span><span class="font-normal text-slate-700">${isFam ? 'رب أسرة' : 'فرد من الأسرة'}</span></div>
              <div><span class="text-slate-400 block">رقم الاستمارة:</span><span class="font-normal text-sky-700 num">${escapeHtml(target.formNo)}</span></div>
              <div><span class="text-slate-400 block">الفرع:</span><span class="font-normal text-slate-700">${escapeHtml(decodeBranch(target.branch))}</span></div>
              <div><span class="text-slate-400 block">العمر:</span><span class="font-normal num text-slate-700">${isFam ? (calcAgeFromDob(target.dob) ?? '—') : (target.age ?? '—')} سنة</span></div>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
            <h4 class="text-xs font-normal text-slate-500 border-b border-slate-200 pb-1.5">الوضع المهني وحالة العمل</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label class="text-xs font-normal text-slate-700">حالة العمل *</label><select name="work" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal"><option value="1" ${Number(target.work) === 1 ? 'selected' : ''}>يعمل</option><option value="2" ${Number(target.work) !== 1 ? 'selected' : ''}>لا يعمل</option></select></div>
              <div><label class="text-xs font-normal text-slate-700">المهنة / المسمى الوظيفي</label><div class="flex items-center gap-1 mt-1"><select name="jobCode" class="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal">${buildOptions(state.jobs || DEFAULT_JOBS, target.jobCode || '', '— اختر المهنة —')}</select><button type="button" data-inline-add="jobs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
              ${isFam ? `
              <div><label class="text-xs font-normal text-slate-700">مكان العمل</label><select name="workPlace" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal"><option value="1" ${Number(target.workPlace) === 1 ? 'selected' : ''}>داخل قطاع غزة</option><option value="2" ${Number(target.workPlace) === 2 ? 'selected' : ''}>داخل الخط الأخضر</option><option value="3" ${Number(target.workPlace) === 3 ? 'selected' : ''}>خارج فلسطين</option><option value="4" ${Number(target.workPlace) === 4 ? 'selected' : ''}>أخرى</option></select></div>
              <div><label class="text-xs font-normal text-slate-700">الدخل الشهري التقريبي (₪)</label><input type="number" name="income" value="${target.income || 0}" class="w-full mt-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-normal num" /></div>` : ''}
            </div>
          </div>`;
      } else if (type === 'individual') {
        fields.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
        title.textContent = item ? 'تعديل بيانات الفرد' : 'إضافة فرد جديد';
        const d = item || { formNo: '', branch: '', nationalId: '', fullName: '', gender: 1, dob: '', age: 0, relation: 2, eduLevel: 1, specCode: '', work: 2, jobCode: '', hasDiff: 2, diffOther: '' };
        const sortedFams = [...(state.families || [])].sort((a, b) => (Number(a.formNo) || 0) - (Number(b.formNo) || 0));
        const hasCurFam = d.formNo && sortedFams.some(f => String(f.formNo) === String(d.formNo));
        const formNoOptions = '<option value="">— اختر رقم الاستمارة / رب الأسرة —</option>' +
          (d.formNo && !hasCurFam ? `<option value="${escapeHtml(d.formNo)}" selected>${escapeHtml(d.formNo)}</option>` : '') +
          sortedFams.map(f => `<option value="${escapeHtml(f.formNo)}" ${String(d.formNo) === String(f.formNo) ? 'selected' : ''}>${escapeHtml(f.formNo)} — ${escapeHtml(f.head || '')}</option>`).join('');
        fields.innerHTML = `
          <div><label class="text-xs">رقم الاستمارة *</label><select name="formNo" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${formNoOptions}</select></div>
          <div><label class="text-xs">الفرع</label><div class="flex items-center gap-1 mt-1"><select name="branch" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(state.branches, d.branch || '', '— تلقائي من الأسرة / اختر —')}</select><button type="button" data-inline-add="branches" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
          <div><label class="text-xs">رقم الهوية</label><input name="nationalId" value="${escapeHtml(d.nationalId)}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">العلاقة</label><select name="relation" data-prev-rel="${escapeHtml(d.relation ?? 2)}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(MAP_REL, d.relation, 'اختر')}</select></div>
          <div><label class="text-xs">رقم الجوال</label><input name="mobile" value="${escapeHtml(d.mobile || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div class="sm:col-span-2"><label class="text-xs">الاسم رباعي *</label><input name="fullName" value="${escapeHtml(d.fullName)}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">الجنس</label><select name="gender" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"><option value="1" ${d.gender == 1 ? 'selected' : ''}>ذكر</option><option value="2" ${d.gender == 2 ? 'selected' : ''}>أنثى</option></select></div>
          <div><label class="text-xs">الحالة الاجتماعية</label><select name="marital" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(MAP_MARITAL, normalizeMaritalValue(d.marital, d.relation), 'اختر')}</select></div>
          <div><label class="text-xs">تاريخ الميلاد</label><input type="date" name="dob" value="${escapeHtml(d.dob && d.dob !== '11/11/1111' ? String(d.dob).slice(0, 10) : '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">العمر</label><input type="number" name="age" value="${d.age}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">التعليم</label><select name="eduLevel" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(MAP_EDU_LEVEL, d.eduLevel, 'اختر')}</select></div>
          <div><label class="text-xs">التخصص</label><div class="flex items-center gap-1 mt-1"><select name="specCode" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(state.specs, d.specCode, 'لا يوجد')}</select><button type="button" data-inline-add="specs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
          <div><label class="text-xs">العمل</label><select name="work" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"><option value="1" ${d.work == 1 ? 'selected' : ''}>يعمل</option><option value="2" ${d.work != 1 ? 'selected' : ''}>لا يعمل</option></select></div>
          <div><label class="text-xs">طبيعة العمل</label><div class="flex items-center gap-1 mt-1"><select name="jobCode" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(state.jobs, d.jobCode, 'غير محدد')}</select><button type="button" data-inline-add="jobs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
          <div><label class="text-xs">صعوبة صحية؟</label><select name="hasDiff" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"><option value="2" ${d.hasDiff != 1 ? 'selected' : ''}>لا</option><option value="1" ${d.hasDiff == 1 ? 'selected' : ''}>نعم</option></select></div>
          <div class="sm:col-span-2"><label class="text-xs">تفاصيل الصعوبة</label><div class="flex items-center gap-1 mt-1"><select name="diffOther" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(state.diffs, d.diffOther, 'لا يوجد')}</select><button type="button" data-inline-add="diffs" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
          <div><label class="text-xs">مقيم خارج البلاد؟</label><select name="isAbroad" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"><option value="0" ${Number(d.isAbroad) !== 1 ? 'selected' : ''}>لا</option><option value="1" ${Number(d.isAbroad) === 1 ? 'selected' : ''}>نعم</option></select></div>
          <div><label class="text-xs">البلد</label><input name="abroadCountry" value="${escapeHtml(d.abroadCountry || '')}" placeholder="اسم الدولة..." class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>`;
        const indFormSelect = fields.querySelector('select[name="formNo"]');
        const indBranchSelect = fields.querySelector('select[name="branch"]');
        if (indFormSelect && indBranchSelect) {
          indFormSelect.addEventListener('change', () => {
            const matchedFam = (state.families || []).find(f => String(f.formNo) === String(indFormSelect.value));
            if (matchedFam && matchedFam.branch) {
              indBranchSelect.value = String(matchedFam.branch);
              syncComboboxDisplay(indBranchSelect);
            }
          });
        }
        const indDobInput = fields.querySelector('input[name="dob"]');
        if (indDobInput) {
          indDobInput.addEventListener('input', () => {
            const calc = calcAgeFromDob(indDobInput.value);
            if (calc !== null) {
              const ageInp = fields.querySelector('input[name="age"]');
              if (ageInp) ageInp.value = calc;
            }
          });
        }
      } else if (type === 'deceased') {
        fields.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
        title.textContent = (item && item.id) ? 'تعديل سجل (شهداء)' : 'إضافة سجل (شهداء)';
        const nextRecNo = Math.max(0, ...(state.deceased || []).map(m => Number(m.recNo) || 0)) + 1;
        const d = item || { recNo: nextRecNo, status: 'شهيد', name: '', nationalId: '', date: '', place: '', desc: '' };
        fields.innerHTML = `
          <div id="dec-dup-alert" class="hidden sm:col-span-2 p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium leading-relaxed"></div>
          <div><label class="text-xs">الرقم</label><input name="recNo" value="${escapeHtml(d.recNo || nextRecNo)}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">الحالة *</label><select name="status" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${['شهيد', 'متوفي'].map(opt => `<option value="${opt}" ${String(d.status ?? '').trim() === opt ? 'selected' : ''}>${opt}</option>`).join('')}</select></div>
          <div class="sm:col-span-2"><label class="text-xs">الاسم رباعي *</label><input name="name" value="${escapeHtml(d.name || '')}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">رقم الهوية</label><input name="nationalId" value="${escapeHtml(d.nationalId || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">تاريخ الحالة</label><input name="date" value="${escapeHtml(d.date || '')}" placeholder="YYYY-MM-DD" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div class="sm:col-span-2"><label class="text-xs">مكان الحالة</label><input name="place" value="${escapeHtml(d.place || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div class="sm:col-span-2"><label class="text-xs">وصف ما حدث</label><textarea name="desc" rows="2" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${escapeHtml(d.desc || '')}</textarea></div>`;

        const nameInp = fields.querySelector('input[name="name"]');
        const nidInp = fields.querySelector('input[name="nationalId"]');
        const alertBox = fields.querySelector('#dec-dup-alert');

        const validateDeceasedLive = () => {
          if (!alertBox || !nameInp) return;
          const check = checkDeceasedDuplicate(nameInp.value, nidInp?.value, item);
          if (check.blocked) {
            alertBox.textContent = check.message;
            alertBox.classList.remove('hidden');
          } else {
            alertBox.textContent = '';
            alertBox.classList.add('hidden');
          }
        };

        if (nameInp) {
          nameInp.addEventListener('input', debounce(validateDeceasedLive, 300));
          nameInp.addEventListener('blur', validateDeceasedLive);
        }
        if (nidInp) {
          nidInp.addEventListener('input', debounce(validateDeceasedLive, 300));
          nidInp.addEventListener('blur', validateDeceasedLive);
        }
      } else if (type === 'injured') {
        fields.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
        title.textContent = item ? 'تعديل سجل (مصاب / مريض)' : 'إضافة مصاب / مريض';
        const injCount = (state.injured || []).filter(m => !normalizeArabic(m.status || m.state || '').includes('اسير')).length;
        const nextRecNo = injCount + 1;
        const d = item || { recNo: nextRecNo, status: 'مصاب', name: '', nationalId: '', date: '', place: '', desc: '' };
        const displayRecNo = (item && item.id) ? (d.recNo || nextRecNo) : nextRecNo;
        fields.innerHTML = `
          <div><label class="text-xs font-semibold">الرقم (تسلسلي تلقائي)</label><input name="recNo" value="${escapeHtml(displayRecNo)}" readonly tabindex="-1" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed select-none text-sm num" /></div>
          <div><label class="text-xs">الحالة *</label><select name="status" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${['مصاب', 'مريض'].map(opt => `<option value="${opt}" ${String(d.status || 'مصاب').trim() === opt ? 'selected' : ''}>${opt}</option>`).join('')}</select></div>
          <div class="sm:col-span-2"><label class="text-xs">الاسم رباعي *</label><input name="name" value="${escapeHtml(d.name || '')}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">رقم الهوية</label><input name="nationalId" value="${escapeHtml(d.nationalId || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">تاريخ الإصابة</label><input name="date" value="${escapeHtml(d.date || '')}" placeholder="YYYY-MM-DD" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">مكان الإصابة</label><input name="place" value="${escapeHtml(d.place || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div class="sm:col-span-2"><label class="text-xs">وصف الإصابة / المرض</label><textarea name="desc" rows="2" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${escapeHtml(d.desc || '')}</textarea></div>`;
      } else if (type === 'prisoner') {
        fields.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
        title.textContent = item ? 'تعديل سجل أسير' : 'إضافة أسير';
        const prisCount = (state.injured || []).filter(m => normalizeArabic(m.status || m.state || '').includes('اسير')).length;
        const nextRecNo = prisCount + 1;
        const d = item || { recNo: nextRecNo, status: 'أسير', name: '', nationalId: '', date: '', place: '', desc: '' };
        const displayRecNo = (item && item.id) ? (d.recNo || nextRecNo) : nextRecNo;
        fields.innerHTML = `
          <div><label class="text-xs font-semibold">الرقم (تسلسلي تلقائي)</label><input name="recNo" value="${escapeHtml(displayRecNo)}" readonly tabindex="-1" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed select-none text-sm num" /></div>
          <div><label class="text-xs">الحالة *</label><input type="hidden" name="status" value="أسير" /><input type="text" value="أسير" readonly disabled class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-purple-50 text-purple-800 text-sm" /></div>
          <div class="sm:col-span-2"><label class="text-xs">الاسم رباعي *</label><input name="name" value="${escapeHtml(d.name || '')}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">رقم الهوية</label><input name="nationalId" value="${escapeHtml(d.nationalId || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">تاريخ الاعتقال</label><input name="date" value="${escapeHtml(d.date || '')}" placeholder="YYYY-MM-DD" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div class="sm:col-span-2"><label class="text-xs">مكان الاعتقال / السجن</label><input name="place" value="${escapeHtml(d.place || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div class="sm:col-span-2"><label class="text-xs">تفاصيل وظروف الاعتقال</label><textarea name="desc" rows="2" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${escapeHtml(d.desc || '')}</textarea></div>`;
      } else if (type === 'orphan') {
        fields.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
        title.textContent = item ? 'تعديل بيانات يتيم' : 'إضافة يتيم جديد';
        const nextRecNo = Math.max(0, ...(state.orphans || []).map(o => Number(o.recNo) || 0)) + 1;
        const d = item || { recNo: nextRecNo, formNo: '', branch: '', fullName: '', nationalId: '', dob: '', gender: '1', orphanType: 'يتيم الأب', deceasedId: '', deceasedName: '', deathCause: 'شهيد', deathDate: '', guardianName: '', guardianRel: 'الأم', guardianWomanId: '', mobile: '', eduStage: 'ابتدائي', sponsorshipStatus: 'غير مكفول', sponsorName: '', sponsorshipAmount: '', healthNotes: '', adultStatus: '' };
        const liveAge = getOrphanLiveAge(d);
        const decOpts = '<option value="">— ربط يدوي من سجل الشهداء —</option>' + (state.deceased || []).map(dec => `<option value="${escapeHtml(dec.id)}" ${String(d.deceasedId || '') === String(dec.id) ? 'selected' : ''}>${escapeHtml(dec.name || '')} (${escapeHtml(dec.status || 'شهيد')} ${dec.date ? '- ' + escapeHtml(dec.date) : ''})</option>`).join('');
        const womOpts = '<option value="">— ربط بسجل السيدات (اختياري) —</option>' + (state.women || []).map(w => `<option value="${escapeHtml(w.id)}" ${String(d.guardianWomanId || '') === String(w.id) ? 'selected' : ''}>${escapeHtml(w.name || '')} (${escapeHtml(w.status || '')})</option>`).join('');
        fields.innerHTML = `
          <div><label class="text-xs">الرقم</label><input name="recNo" value="${escapeHtml(d.recNo || nextRecNo)}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">رقم الاستمارة</label><input name="formNo" value="${escapeHtml(d.formNo || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">الفرع</label><select name="branch" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(state.branches, d.branch || '', '— اختر الفرع —')}</select></div>
          <div><label class="text-xs">الجنس</label><select name="gender" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"><option value="1" ${String(d.gender) === '1' ? 'selected' : ''}>ذكر</option><option value="2" ${String(d.gender) === '2' ? 'selected' : ''}>أنثى</option></select></div>
          <div class="sm:col-span-2"><label class="text-xs">اسم اليتيم رباعي *</label><input name="fullName" value="${escapeHtml(d.fullName || '')}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">رقم الهوية</label><input name="nationalId" value="${escapeHtml(d.nationalId || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">تاريخ الميلاد</label><input type="date" name="dob" value="${escapeHtml(d.dob || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div class="sm:col-span-2 p-2.5 rounded-xl bg-rose-50/50 border border-rose-200 space-y-2">
            <label class="text-xs text-rose-800 block">الأب / الأم من سجل الشهداء (ربط يدوي أو تلقائي)</label>
            <select id="orp-deceased-select" name="deceasedId" class="w-full px-3 py-2 rounded-xl border border-rose-200 bg-white text-sm">${decOpts}</select>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div><label class="text-[11px] text-slate-600">اسم الأب/الأم المتوفى</label><input id="orp-deceased-name" name="deceasedName" value="${escapeHtml(d.deceasedName || '')}" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs" /></div>
              <div><label class="text-[11px] text-slate-600">سبب الوفاة</label><select id="orp-death-cause" name="deathCause" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">${['شهيد', 'وفاة طبيعية'].map(x => `<option value="${x}" ${(d.deathCause || 'شهيد') === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
              <div><label class="text-[11px] text-slate-600">تاريخ الوفاة</label><input id="orp-death-date" name="deathDate" value="${escapeHtml(d.deathDate || '')}" placeholder="YYYY-MM-DD" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs num" /></div>
            </div>
          </div>
          <div><label class="text-xs">نوع اليُتم</label><select name="orphanType" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${['يتيم الأب', 'يتيم الأم', 'يتيم الأبوين'].map(x => `<option value="${x}" ${(d.orphanType || 'يتيم الأب') === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div><label class="text-xs">المرحلة الدراسية</label><select name="eduStage" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${['روضة', 'ابتدائي', 'إعدادي', 'ثانوي', 'جامعي', 'غير ملتحق'].map(x => `<option value="${x}" ${(d.eduStage || 'ابتدائي') === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div><label class="text-xs">اسم المعيل / الوصي</label><input name="guardianName" value="${escapeHtml(d.guardianName || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">صلة المعيل</label><select name="guardianRel" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${['الأم', 'الجد', 'الجدة', 'العم', 'العمة', 'الخال', 'الأخ', 'الجد / رب الأسرة', 'أخرى'].map(x => `<option value="${x}" ${(d.guardianRel || 'الأم') === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div><label class="text-xs">الأم / المعيلة (من شاشة السيدات)</label><select id="orp-woman-select" name="guardianWomanId" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${womOpts}</select></div>
          <div><label class="text-xs">جوال التواصل</label><input name="mobile" value="${escapeHtml(d.mobile || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">حالة الكفالة</label><select name="sponsorshipStatus" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${['غير مكفول', 'مكفول'].map(x => `<option value="${x}" ${(d.sponsorshipStatus || 'غير مكفول') === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div><label class="text-xs">اسم الجهة الكافلة</label><input name="sponsorName" value="${escapeHtml(d.sponsorName || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">قيمة الكفالة الشهرية</label><input name="sponsorshipAmount" value="${escapeHtml(d.sponsorshipAmount || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">الوضع عند بلوغ 18 عاماً</label><select name="adultStatus" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm ${liveAge !== null && liveAge >= 18 ? 'border-amber-400 bg-amber-50/40' : ''}">${['', 'مستمر في التعليم الجامعي', 'بحاجة لرعاية', 'بالغ مستقل'].map(x => `<option value="${x}" ${(d.adultStatus || '') === x ? 'selected' : ''}>${x || '— أقل من 18 / غير محدد —'}</option>`).join('')}</select></div>
          <div class="sm:col-span-2"><label class="text-xs">الحالة الصحية والاحتياجات الخاصة</label><textarea name="healthNotes" rows="2" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">${escapeHtml(d.healthNotes || '')}</textarea></div>`;
        setTimeout(() => {
          document.getElementById('orp-woman-select')?.addEventListener('change', (ev) => {
            const wObj = (state.women || []).find(x => String(x.id) === String(ev.target.value));
            if (wObj) {
              const gNameEl = document.querySelector('#mf-form [name="guardianName"]');
              const gRelEl = document.querySelector('#mf-form [name="guardianRel"]');
              const fNoEl = document.querySelector('#mf-form [name="formNo"]');
              const brEl = document.querySelector('#mf-form [name="branch"]');
              const mobEl = document.querySelector('#mf-form [name="mobile"]');
              if (gNameEl) gNameEl.value = wObj.name || '';
              if (gRelEl) { gRelEl.value = 'الأم'; syncComboboxDisplay(gRelEl); }
              const mInd = findWomanIndividual(wObj);
              if (mInd) {
                const fam = (state.families || []).find(f => String(f.formNo) === String(mInd.formNo));
                if (fNoEl && mInd.formNo) fNoEl.value = mInd.formNo;
                if (brEl && (mInd.branch || fam?.branch)) { brEl.value = mInd.branch || fam.branch; syncComboboxDisplay(brEl); }
                if (mobEl && (mInd.mobile || fam?.mobile)) mobEl.value = mInd.mobile || fam.mobile;
              }
            }
          });
          document.getElementById('orp-deceased-select')?.addEventListener('change', (ev) => {
            const decObj = (state.deceased || []).find(x => String(x.id) === String(ev.target.value));
            if (decObj) {
              const nm = document.getElementById('orp-deceased-name');
              const cs = document.getElementById('orp-death-cause');
              const dt = document.getElementById('orp-death-date');
              if (nm) nm.value = decObj.name || '';
              if (cs) { cs.value = (decObj.status || '').includes('وفاة') ? 'وفاة طبيعية' : 'شهيد'; syncComboboxDisplay(cs); }
              if (dt && decObj.date) dt.value = decObj.date;
            }
          });
        }, 0);
      } else if (type === 'woman') {
        fields.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
        title.textContent = item ? 'تعديل سجل سيدة' : 'إضافة سجل سيدة';
        const d = item || { name: '', nationalId: '', status: 'ارملة', notes: '' };
        fields.innerHTML = `
          <div class="sm:col-span-2"><label class="text-xs">الاسم *</label><input name="name" value="${escapeHtml(d.name)}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">رقم الهوية</label><input name="nationalId" value="${escapeHtml(d.nationalId || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">الحالة</label><select name="status" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"><option value="ارملة" ${String(d.status || 'ارملة').trim() === 'ارملة' ? 'selected' : ''}>أرملة</option><option value="مطلقة" ${String(d.status ?? '').trim() === 'مطلقة' ? 'selected' : ''}>مطلقة</option></select></div>
          <div class="sm:col-span-2"><label class="text-xs">شرح / ملاحظات</label><input name="notes" value="${escapeHtml(d.notes || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>`;
      } else if (type === 'abroad') {
        fields.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
        title.textContent = item ? 'تعديل سجل مقيم خارج البلاد' : 'إضافة سجل مقيم خارج البلاد';
        const nextRecNo = getNextAbroadRecNo();
        const d = item || { recNo: nextRecNo, name: '', nationalId: '', branch: '', gender: 1, country: '' };
        const displayRecNo = d.recNo || (item ? (state.abroad.indexOf(item) + 1 || nextRecNo) : nextRecNo);
        const curGender = d.gender || ((Number(d.females) > 0 && (Number(d.males) || 0) === 0) ? 2 : 1);
        fields.innerHTML = `
          <div><label class="text-xs">الرقم التسلسلي *</label><input type="number" name="recNo" value="${escapeHtml(displayRecNo)}" required min="1" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">الاسم *</label><input name="name" value="${escapeHtml(d.name || '')}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="text-xs">رقم الهوية</label><input name="nationalId" value="${escapeHtml(d.nationalId || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm num" /></div>
          <div><label class="text-xs">الفرع</label><div class="flex items-center gap-1 mt-1"><select name="branch" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${buildOptions(state.branches, d.branch || '', '— اختر الفرع —')}</select><button type="button" data-inline-add="branches" class="admin-only px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-normal whitespace-nowrap shrink-0 cursor-pointer">+ إضافة</button></div></div>
          <div><label class="text-xs">الجنس</label><select name="gender" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"><option value="1" ${Number(curGender) === 1 ? 'selected' : ''}>ذكر</option><option value="2" ${Number(curGender) === 2 ? 'selected' : ''}>أنثى</option></select></div>
          <div><label class="text-xs">البلد *</label><input name="country" value="${escapeHtml(d.country || '')}" required class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>`;
      }

      upgradeSearchableComboboxes(fields);
      openModalEl('modal-form');
    }

