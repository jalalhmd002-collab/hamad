    // =========================================================================
    // إعدادات الربط السحابي (Google Apps Script Web App URL)
    // =========================================================================
    const DEFAULT_GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwIzcZyzivQkX3QieRxYQqcZ8HePoHlv6-nkmw67Wqd_dCjzYR5JB2dDpAOWyYWeFIWsw/exec';
    const GAS_URL_STORAGE_KEY = 'AbuHazem_GAS_URL_v1';
    const ADMIN_SESSION_KEY = 'AbuHazem_AdminSession_v1';
    const LOCAL_UNAPPROVED_KEY = 'AbuHazem_LocalUnapproved_v1';
    const PENDING_QUEUE_KEY = 'AbuHazem_PendingQueue_v1';

    function generateUniqueId() {
      return Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    }

    function debounce(fn, delay = 300) {
      let timer = null;
      return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
      };
    }

    function getGasUrl() {
      if (DEFAULT_GAS_WEB_APP_URL && !DEFAULT_GAS_WEB_APP_URL.includes('YOUR_GOOGLE_APPS_SCRIPT')) {
        return DEFAULT_GAS_WEB_APP_URL.trim();
      }
      return '';
    }

    if (typeof Chart !== 'undefined' && Chart.defaults) {
      Chart.defaults.locale = 'en-US';
    }

    function syncBodyScrollLock() {
      const anyOpen = ['modal-family-detail', 'modal-form', 'modal-confirm', 'modal-print-scope', 'modal-sync', 'modal-dir-add', 'jh-nav-menu-modal', 'modal-pin', 'welcomeModal', 'mobileMoreMenuModal']
        .some(id => {
          const el = document.getElementById(id);
          return el && !el.classList.contains('hidden');
        });
      document.body.classList.toggle('modal-open', anyOpen);
    }

    let savedModalScrollY = null;

    function openModalEl(id) {
      const el = document.getElementById(id);
      if (!el) return;
      if (!document.body.classList.contains('modal-open')) {
        savedModalScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      }
      el.classList.remove('hidden');
      el.classList.add('flex');
      if (id === 'modal-family-detail') {
        document.querySelector('main')?.classList.add('no-print');
      }
      syncBodyScrollLock();
    }

    function closeModalEl(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.add('hidden');
      el.classList.remove('flex');
      if (id === 'modal-family-detail') {
        document.querySelector('main')?.classList.remove('no-print');
      }
      if (typeof cleanupModalComboboxes === 'function') {
        cleanupModalComboboxes(id === 'modal-form' ? document.getElementById('mf-fields') : null, id === 'modal-form');
      }
      document.querySelectorAll('.app-select-dropdown').forEach(d => d.classList.add('hidden'));
      syncBodyScrollLock();
      if (!document.body.classList.contains('modal-open') && savedModalScrollY !== null) {
        const y = savedModalScrollY;
        savedModalScrollY = null;
        requestAnimationFrame(() => window.scrollTo(0, y));
      }
      if (id === 'welcomeModal') {
        if (welcomeAutoCloseTimer) {
          clearTimeout(welcomeAutoCloseTimer);
          welcomeAutoCloseTimer = null;
        }
        checkOnboarding();
      }
    }

    // Default Reference Dictionaries
    const DEFAULT_BRANCHES = {"1": "محمد الشيخ", "2": "شحادة وعبد الكريم", "3": "محمد مصطفى وعبد الرازق", "4": "يوسف محمد احمد عبد الكريم", "5": "القرمان", "6": "إبراهيم خليل", "7": "الحج توفيق", "8": "عبد الهادي", "9": "عبد المجيد", "10": "احمد عبد الهادي", "11": "محمود الشيخ"};
    const DEFAULT_JOBS = {"1": "متقاعد مدني رام الله)", "2": "شرطي مدني رام الله)", "3": "سائق", "4": "لا يعمل", "5": "دكتور منظار وجهاز هضمي", "6": "مشرف صالة", "7": "عامل بناء", "8": "مدير نقل جوي", "9": "صيدلي", "10": "رئيس قسم في المحكمة", "11": "ضابط في المباحث", "12": "عقيد في الدفاع المدني", "13": "مهندس زراعي", "14": "مدير مدرسة", "15": "طبيب عظام", "16": "كهربائي", "17": "مهندس مدني", "18": "دكتور تخدير", "19": "إداري (دائرة الرقابة والمتابعة)", "20": "بقال سمانة", "21": "مزارع", "22": "باحث اجتماعي", "23": "خياط", "24": "مساعد قصّير", "25": "طبيب أسنان", "26": "محامي", "27": "عامل طوبار", "28": "بقال أدوات منزلية", "29": "شرطي متقاعد", "30": "أجرة محلات", "31": "ميكانيكي", "32": "بائع بوظة", "33": "عامل نظافة", "34": "كاتب مش مشفى", "35": "بائع في محل حلويات", "36": "مهندس طبي", "37": "بائع في محل إكسسوارات", "38": "عامل في مصنع", "39": "ممرض", "40": "حلاق", "41": "مندوب مبيعات", "42": "أبحاث تخرج", "43": "سائق موظف غزة", "44": "عامل على بسطة", "45": "في الهلال الأحمر", "46": "مدير وحدة تزويد المياه بالجملة (رام الله)", "47": "معلم رياضيات", "48": "مدرس وكالة", "49": "دائرة الشؤون المدنية", "50": "شغل نت", "51": "شرطي مدني (غزة)", "52": "مدرس خصوصي", "53": "عامل على حصان (كارة)", "54": "عامل مهدّة", "55": "عامل في شركة", "56": "مدرس أحكام قرآن", "57": "عاملة في صالون نساء", "58": "مهندس مشاريع", "59": "بائع في كشك", "60": "توصيل ديلفري", "61": "دورة إرشاد نفسي", "62": "موظف بلدية", "63": "عامل نقل أنابيب غاز", "64": "عامل كافيتيريا", "65": "موظف في سلطة الطاقة", "66": "حفر آبار مياه", "67": "حداد", "68": "عامل في الخردة", "69": "مدرس حكومة", "70": "مدير دائرة المعلومات الجمركية", "71": "إمام مسجد وخطيب", "72": "مراسل في الإحصاء", "73": "طوبرجي", "74": "نجار", "75": "بائع دخان", "76": "عامل في كسارة حجار", "77": "عامل في شركة لف مواتير", "78": "معلمة في الروضة", "79": "عامل في مصنع زجاج", "80": "دكتور جامعة", "81": "موظف في شركة الاتصالات", "82": "بائع خضرة", "83": "مدير مكتب تاجير سيارات", "84": "توصيل مسافرين على معبر إيرز", "85": "بائع فواكه", "86": "معلم تريبة إسلامية", "87": "أخصائي مخبري", "88": "بائع أدوية زراعية", "89": "قبالة", "90": "محاسب", "91": "دهان", "92": "موظف متقاعد من شركة الاتصالات", "94": "مدير في الأونوروا", "95": "في ديوان الموظفين", "96": "تسويق الكتروني", "97": "موظف مدني (رام الله)", "98": "موظف مدني (غزة)", "99": "مغني", "100": "مساعد بنّاء", "101": "موظف في جمعية", "102": "مشرف تمريض", "103": "مدرب حديد", "104": "مدير أمن في المدرسة الأمريكية", "105": "في مختبر تحاليل طبية", "106": "عامل في الوكالة", "107": "عامل في مطحنة", "108": "عامل في محل سباكة", "109": "حارس", "110": "طبيب أطفال", "111": "بائع في دكان مجمدات", "112": "آذن في الجامع", "113": "بائع سيراميك", "114": "تاجر سيراميك", "115": "تجارة", "116": "دكتور جامعة متقاعد", "117": "بائع في محل ملابس", "118": "بائع كعك", "119": "بليط", "120": "تفصيل عجانات", "121": "عضو مجلس سياسي", "122": "معلم لغة انجليزية", "123": "مدرس في روضة صم", "124": "متقاعد وكالة", "125": "سكرتير", "126": "طبيب عام", "127": "مصور", "128": "أمين مكتبات", "129": "دورة برمجيات كمبيوتر", "130": "عامل في مطعم", "131": "سباك", "132": "متقاعد من البلدية", "133": "مؤذن", "134": "في مصنع ذهب", "135": "موظف في مؤسسة أجنبية", "136": "عتّال"};
    const DEFAULT_SPECS = {"1001": "علاج طبيعي", "1021": "وسائط متعددة", "1002": "صيدلة", "1022": "طب أسنان", "1003": "هندسة مدني", "1023": "قانون", "1004": "دكتور تخدير", "1024": "تمريض", "1005": "دكتور صيدلي", "1025": "خدمة اجتماعية فندقة وسياحة", "1006": "هندسة حاسوب", "1026": "تعليم أساسي", "1007": "كلية عسكرية", "1027": "إدارة أعمال انجليزي", "1008": "تاريخ", "1028": "سكرتاريا طبية", "1009": "إدارة صحية", "1029": "دكتور عام", "1010": "تصنيع غذائي", "1030": "صحافة", "1011": "محاسبة", "1031": "هندسة طبية", "1012": "نظم معلومات", "1032": "كهرباء", "1013": "IT", "1033": "جغرافيا", "1014": "فيزياء", "1034": "إدارة أعمال", "1015": "أصول دين", "1035": "هندسة ديكور", "1016": "تربية انجلش", "1036": "لغة عربية", "1017": "رياضيات", "1037": "دبلوم تلفزيون", "1018": "علم نفس وعلم اجتماع", "1038": "هندسة برمجيات", "1019": "خدمة اجتماعية", "1039": "آداب", "1020": "تجارة مالية", "1040": "كيمياء", "1041": "تدريب مهني (بلاط)", "1061": "تصوير", "1042": "شريعة", "1062": "كلية الدعوة", "1043": "إرشاد نفسي", "1063": "زراعة", "1044": "إدارة مناهج", "1064": "تحاليل طبية", "1045": "هندسة معماري", "1065": "آداب انجليزي فرنسي", "1046": "طبيب عظام", "1066": "اجتماع علوم سياسية", "1047": "أحياء", "1067": "علاقات عامة", "1048": "هندسة ميكانيكي", "1068": "تدريب مهني (نجارة)", "1049": "تصميم أزياء", "1069": "سكرتاريا", "1050": "مهندس كهرباء", "1070": "تربية طفل", "1051": "تجارة", "1071": "طاقة شمسية", "1052": "محاماة", "1072": "تربية رياضية", "1053": "تصميم جرافيكي", "1073": "كهربائي سيارات", "1054": "تربية إسلامية", "1074": "حقوق", "1055": "علوم مصرفية ومالية", "1075": "إدارة مكاتب", "1056": "هندسة اتصالات", "1076": "تخدير وإنعاش", "1057": "حدادة وخراطة", "1077": "قبالة", "1058": "تجارة الكترونية", "1078": "إحصاء", "1059": "إدارة مؤسسات", "1079": "فني صحي وأشعة", "1060": "طبيب منظار وجهاز هضمي", "1080": "إقتصاد", "1081": "إدارة مشاريع", "1082": "تغذية علاجية", "1083": "هندسة جيولوجيا", "1084": "صناعة", "1085": "خياطة", "1086": "تجارة انجليزي", "1087": "هندسة ميكاترونكس", "1088": "علوم سياسية", "1089": "اتصالات", "1090": "فني أسنان", "1091": "علاج وظيفي", "1092": "دكتور أطفال", "1093": "هندسة صناعية", "1094": "برمجة", "1095": "إعلام واتصال جماهيري", "1096": "معهد صم", "1097": "حضارة إسلامية", "1098": "علم مكتبات", "1099": "كلية بحرية"};
    const DEFAULT_DIFFS = {"1": "ضمور في الدماغ", "21": "قلب", "2": "عرج بسبب شلل الأطفال", "22": "حجر كلس في المفصل", "3": "مشاكل في الأعضاء التناسلية", "23": "بتر الأرجل من اعلى", "4": "زيادة كهرباء", "24": "مقعد", "5": "ضيق في التنفس", "25": "فشل كلوي", "6": "جريح", "26": "جلطة", "7": "كلية واحدة", "27": "نقص اكسجين ساعة الولادة", "8": "سرطان في الدماغ", "28": "انفصام شخصية", "9": "شلل", "29": "عصب القدم", "10": "سرطان في الغدة النخامية", "11": "بطء نمو", "31": "نقص كالسيوم", "12": "غضروف", "32": "بلاتين في اليد", "13": "سرطان", "33": "روماتزم", "14": "تخلف عقلي", "34": "متلازمة داون", "15": "ضغط", "16": "سكر", "17": "نقص في النمو", "18": "بتر في القدم", "19": "قصر في القدم", "20": "كساح"};

    // Lookup Dictionaries
    const MAP_GENDER = { 1: 'ذكر', 2: 'أنثى', 0: 'غير محدد' };
    const MAP_MARITAL = { 1: 'أعزب / عزباء', 2: 'متزوج / متزوجة', 3: 'أرمل / أرملة', 4: 'مطلق / مطلقة' };

    function normalizeMaritalValue(val, relation = null) {
      const s = normalizeArabic(val);
      if (s === '1' || s.includes('اعزب') || s.includes('عزباء')) return '1';
      if (s === '2' || s.includes('متزوج')) return '2';
      if (s === '3' || s.includes('ارمل')) return '3';
      if (s === '4' || s.includes('مطلق')) return '4';
      const relStr = normalizeArabic(relation);
      if (relation !== null && relation !== undefined && (Number(relation) === 1 || relStr.includes('زوج'))) {
        return '2';
      }
      return '';
    }

    function decodeMarital(val) {
      if (val === null || val === undefined || val === '') return '—';
      const norm = normalizeMaritalValue(val);
      if (norm && MAP_MARITAL[norm]) return MAP_MARITAL[norm];
      return String(val);
    }

    function getNextAbroadRecNo() {
      const maxNo = (state.abroad || []).reduce((m, a, idx) => Math.max(m, Number(a.recNo) || (idx + 1)), 0);
      return maxNo + 1;
    }

    function validateNationalId(nidRaw, required = false) {
      const nid = toEnglishDigits(String(nidRaw || '')).trim();
      if (!nid) {
        return required ? { ok: false, msg: 'رقم الهوية مطلوب (9 أرقام إنجليزية)' } : { ok: true, nid: '' };
      }
      if (!/^\d{9}$/.test(nid)) {
        return { ok: false, msg: 'رقم الهوية يجب أن يتكون من 9 أرقام إنجليزية فقط' };
      }
      if (/^(\d)\1{8}$/.test(nid)) {
        return { ok: false, msg: `رقم الهوية (${nid}) رقم وهمي غير مقبول` };
      }
      return { ok: true, nid };
    }

    function cascadeNationalIdUpdate(oldNid, newNid) {
      const o = toEnglishDigits(String(oldNid || '')).trim();
      const n = toEnglishDigits(String(newNid || '')).trim();
      if (!o || o === n) return;
      [state.families, state.individuals, state.women, state.abroad, state.deceased, state.injured].forEach(arr => {
        (arr || []).forEach(rec => {
          if (toEnglishDigits(String(rec.nationalId || '')).trim() === o) {
            rec.nationalId = n;
          }
        });
      });
    }

    function findDeceasedByNationalId(nid) {
      const clean = String(nid ?? '').trim();
      if (!clean) return null;
      return (state.deceased || []).find(d => String(d.nationalId ?? '').trim() === clean) || null;
    }

    function isHeadIndividualOfFamily(ind, fam) {
      if (!ind || !fam) return false;
      if (String(ind.formNo) !== String(fam.formNo)) return false;
      if (Number(ind.relation) === 0) return true;
      const indNid = String(ind.nationalId ?? '').trim();
      const famNid = String(fam.nationalId ?? '').trim();
      if (indNid && famNid && indNid === famNid) return true;
      return false;
    }

    function syncIndividualToAbroad(ind) {
      if (!ind) return;
      const isAbr = Number(ind.isAbroad) === 1;
      const indNid = String(ind.nationalId ?? '').trim();
      const parentFam = (state.families || []).find(f => String(f.formNo) === String(ind.formNo));
      const isHead = parentFam && isHeadIndividualOfFamily(ind, parentFam);

      const existingIdx = (state.abroad || []).findIndex(a =>
        String(a.sourceIndId) === String(ind.id) ||
        (isHead && parentFam && String(a.sourceFamId) === String(parentFam.id)) ||
        (indNid && String(a.nationalId ?? '').trim() === indNid)
      );
      if (isAbr) {
        const payload = {
          branch: ind.branch || '',
          name: ind.fullName || '',
          nationalId: indNid,
          gender: Number(ind.gender) === 2 ? 2 : 1,
          country: String(ind.abroadCountry ?? '').trim(),
          sourceIndId: ind.id
        };
        if (isHead && parentFam) payload.sourceFamId = parentFam.id;
        if (existingIdx !== -1) {
          Object.assign(state.abroad[existingIdx], payload);
        } else {
          state.abroad.unshift(Object.assign({ id: generateUniqueId(), recNo: getNextAbroadRecNo() }, payload));
        }
      } else if (existingIdx !== -1) {
        state.abroad.splice(existingIdx, 1);
      }

      if (isHead && parentFam) {
        const cStr = isAbr ? String(ind.abroadCountry ?? '').trim() : '';
        parentFam.isAbroad = isAbr ? 1 : 0;
        parentFam.abroadCountry = cStr;
        parentFam.headIsAbroad = isAbr ? 1 : 0;
        parentFam.headAbroadCountry = cStr;
      }
    }

    function syncFamilyHeadToAbroad(fam) {
      if (!fam) return;
      const isAbr = Number(fam.isAbroad ?? fam.headIsAbroad) === 1;
      const famCountry = isAbr ? String(fam.abroadCountry || fam.headAbroadCountry || '').trim() : '';
      fam.isAbroad = isAbr ? 1 : 0;
      fam.abroadCountry = famCountry;
      fam.headIsAbroad = isAbr ? 1 : 0;
      fam.headAbroadCountry = famCountry;

      const famNid = String(fam.nationalId ?? '').trim();
      const headInd = (state.individuals || []).find(i => isHeadIndividualOfFamily(i, fam));
      const famGender = (fam.gender !== undefined && fam.gender !== '')
        ? (Number(fam.gender) === 2 ? 2 : 1)
        : (headInd && Number(headInd.gender) === 2 ? 2 : 1);

      if (headInd) {
        headInd.isAbroad = isAbr ? 1 : 0;
        headInd.abroadCountry = famCountry;
        if (fam.gender !== undefined && fam.gender !== '') headInd.gender = famGender;
        if (fam.marital !== undefined && fam.marital !== '') headInd.marital = Number(fam.marital);
      }

      const existingIdx = (state.abroad || []).findIndex(a =>
        String(a.sourceFamId) === String(fam.id) ||
        (headInd && String(a.sourceIndId) === String(headInd.id)) ||
        (famNid && String(a.nationalId ?? '').trim() === famNid)
      );
      if (isAbr) {
        const payload = {
          branch: fam.branch || '',
          name: fam.head || '',
          nationalId: famNid,
          gender: famGender,
          country: famCountry,
          sourceFamId: fam.id
        };
        if (headInd) payload.sourceIndId = headInd.id;
        if (existingIdx !== -1) {
          Object.assign(state.abroad[existingIdx], payload);
        } else {
          state.abroad.unshift(Object.assign({ id: generateUniqueId(), recNo: getNextAbroadRecNo() }, payload));
        }
      } else if (existingIdx !== -1) {
        state.abroad.splice(existingIdx, 1);
      }

      syncFamilyLocalCounts(fam.formNo);
    }

    function formatSmartNationalId(nationalId, isAbroadFlag) {
      const nid = String(nationalId ?? '').trim();
      if (nid) return `<span class="num text-slate-700">${escapeHtml(nid)}</span>`;
      if (Number(isAbroadFlag) === 1) {
        return `<span class="neutral-text-badge text-[11px] font-medium whitespace-nowrap">غير متوفر - خارج البلاد</span>`;
      }
      return `<span class="text-slate-400">—</span>`;
    }

    function syncAbroadRecordToIndividual(abr) {
      if (!abr) return;
      const abrNid = toEnglishDigits(String(abr.nationalId || '')).trim();
      const abrBranch = String(abr.branch || '').trim();
      const abrCountry = String(abr.country ?? '').trim();

      if (!/^\d{9}$/.test(abrNid)) {
        delete abr.sourceIndId;
        delete abr.sourceFamId;
        return;
      }

      let ind = (state.individuals || []).find(i =>
        String(i.id) === String(abr.sourceIndId) ||
        (String(i.nationalId ?? '').trim() === abrNid)
      );

      let fam = (state.families || []).find(f =>
        String(f.id) === String(abr.sourceFamId) ||
        (ind && isHeadIndividualOfFamily(ind, f)) ||
        (String(f.nationalId ?? '').trim() === abrNid)
      );

      if (ind) {
        ind.isAbroad = 1;
        ind.abroadCountry = abrCountry;
        if (!ind.nationalId) ind.nationalId = abrNid;
        abr.sourceIndId = ind.id;
      } else {
        const maxIndId = (state.individuals || []).reduce((mx, x) => Math.max(mx, Number(x.id) || 0), 0);
        const newRel = fam ? 0 : 2;
        ind = {
          id: maxIndId + 1,
          formNo: fam ? fam.formNo : '—',
          branch: abrBranch || (fam ? (fam.branch || '') : ''),
          relCode: newRel,
          relation: newRel,
          nationalId: abrNid,
          fullName: String(abr.name ?? '').trim(),
          gender: Number(abr.gender) === 2 ? 2 : 1,
          dob: '',
          age: null,
          marital: '',
          enrolled: '',
          eduLevel: '',
          specCode: '',
          work: 2,
          jobCode: '',
          hasDiff: 2,
          diffType: 0,
          diffOther: '',
          isAbroad: 1,
          abroadCountry: abrCountry
        };
        state.individuals.unshift(ind);
        abr.sourceIndId = ind.id;
      }

      if (fam) {
        fam.isAbroad = 1;
        fam.headIsAbroad = 1;
        fam.abroadCountry = abrCountry;
        fam.headAbroadCountry = abrCountry;
        abr.sourceFamId = fam.id;
        syncFamilyLocalCounts(fam.formNo);
      } else if (ind && ind.formNo && ind.formNo !== '—') {
        syncFamilyLocalCounts(ind.formNo);
      }
    }

    function syncAbroadToLinkedRecords(abr) {
      syncAbroadRecordToIndividual(abr);
    }

    function unsyncAbroadOnDelete(abr) {
      if (!abr) return;
      const abrNid = String(abr.nationalId ?? '').trim();
      const matchedInds = (state.individuals || []).filter(i =>
        String(i.id) === String(abr.sourceIndId) ||
        (abrNid && String(i.nationalId ?? '').trim() === abrNid)
      );
      matchedInds.forEach(ind => {
        ind.isAbroad = 0;
        ind.abroadCountry = '';
        syncFamilyLocalCounts(ind.formNo);
      });
      const matchedFams = (state.families || []).filter(f =>
        String(f.id) === String(abr.sourceFamId) ||
        (abrNid && String(f.nationalId ?? '').trim() === abrNid) ||
        matchedInds.some(ind => isHeadIndividualOfFamily(ind, f))
      );
      matchedFams.forEach(fam => {
        fam.isAbroad = 0;
        fam.abroadCountry = '';
        fam.headIsAbroad = 0;
        fam.headAbroadCountry = '';
        syncFamilyLocalCounts(fam.formNo);
      });
    }

    function getFamilyGenderCounts(f) {
      const allMembers = (state.individuals || []).filter(i => String(i.formNo) === String(f.formNo));
      if (allMembers.length > 0) {
        const localMembers = allMembers.filter(i => Number(i.isAbroad) !== 1);
        return {
          males: localMembers.filter(m => Number(m.gender) === 1).length,
          females: localMembers.filter(m => Number(m.gender) === 2).length,
          total: localMembers.length
        };
      }
      return {
        males: Number(f.males) || 0,
        females: Number(f.females) || 0,
        total: Number(f.membersCount) || 0
      };
    }

    function syncFamilyLocalCounts(formNo) {
      if (!formNo || formNo === '—') return;
      const fam = (state.families || []).find(f => String(f.formNo) === String(formNo));
      if (!fam) return;
      const allMembers = (state.individuals || []).filter(i => String(i.formNo) === String(formNo));
      const localMembers = allMembers.filter(i => Number(i.isAbroad) !== 1);
      fam.membersCount = localMembers.length;
      fam.males = localMembers.filter(m => Number(m.gender) === 1).length;
      fam.females = localMembers.filter(m => Number(m.gender) === 2).length;
    }

    function syncFemaleToWomenSection(ind, autoNote = '') {
      if (!ind || Number(ind.gender) !== 2) return;
      const mCode = Number(ind.marital);
      const indNid = String(ind.nationalId ?? '').trim();
      const matchIdx = (state.women || []).findIndex(w => {
        const wNid = String(w.nationalId || w.idNum || w.nid || '').trim();
        if (String(w.sourceIndId) === String(ind.id)) return true;
        if (indNid && wNid && indNid === wNid) return true;
        return false;
      });

      if (mCode === 3 || mCode === 4) {
        const statusText = mCode === 3 ? 'ارملة' : 'مطلقة';
        if (matchIdx !== -1) {
          state.women[matchIdx].status = statusText;
          if (indNid) state.women[matchIdx].nationalId = indNid;
          if (String(ind.fullName || ind.name || '').trim()) state.women[matchIdx].name = String(ind.fullName || ind.name || '').trim();
          state.women[matchIdx].sourceIndId = ind.id;
          if (autoNote && !state.women[matchIdx].notes) state.women[matchIdx].notes = autoNote;
        } else {
          state.women.unshift({
            id: generateUniqueId(),
            sourceIndId: ind.id,
            name: String(ind.fullName || ind.name || '').trim(),
            nationalId: indNid,
            status: statusText,
            notes: autoNote
          });
        }
      } else if (matchIdx !== -1) {
        state.women.splice(matchIdx, 1);
      }
    }

    function syncWomanToIndividuals(wom, isDelete = false) {
      if (!wom) return;
      const wNid = String(wom.nationalId || wom.idNum || wom.nid || '').trim();
      const stNorm = normalizeArabic(wom.status || wom.marital || wom.socialStatus || '');
      const targetMarital = isDelete ? '' : (stNorm.includes('مطلق') ? 4 : (stNorm.includes('ارمل') ? 3 : ''));
      (state.individuals || []).forEach(ind => {
        if (Number(ind.gender) !== 2) return;
        const indNid = String(ind.nationalId ?? '').trim();
        if (String(ind.id) === String(wom.sourceIndId) || (wNid && indNid && wNid === indNid)) {
          if (isDelete) {
            if (Number(ind.marital) === 3 || Number(ind.marital) === 4) ind.marital = '';
          } else if (targetMarital) {
            ind.marital = targetMarital;
          }
          if (Number(ind.relation) === 0 && ind.formNo && ind.formNo !== '—') {
            const pFam = (state.families || []).find(f => String(f.formNo) === String(ind.formNo));
            if (pFam) pFam.marital = ind.marital;
          }
        }
      });
    }

    async function maybePromoteWidowToHead(ind, formNo) {
      if (!ind || Number(ind.gender) !== 2 || Number(ind.marital) !== 3) return;
      if (!formNo || formNo === '—' || Number(ind.relation) === 0) return;
      const fam = (state.families || []).find(f => String(f.formNo) === String(formNo));
      if (!fam) return;
      const ok = await askConfirm('ترقية إلى رب أسرة', 'تم تسجيل الحالة كأرملة، هل تريد اعتمادها كرب للأسرة بدلاً من الزوج؟');
      if (!ok) return;

      const prevHead = (state.individuals || []).find(i =>
        String(i.formNo) === String(formNo) && Number(i.relation) === 0 && String(i.id) !== String(ind.id)
      );
      if (prevHead || fam.head) {
        const moveOk = await askConfirm('نقل رب الأسرة السابق', `هل تريد نقل رب الأسرة السابق "${prevHead ? prevHead.fullName : fam.head}" تلقائياً إلى شاشة "الشهداء والمتوفين" وحذفه من سجل الأفراد الأحياء؟`);
        if (moveOk) {
          const prevNid = String(prevHead?.nationalId || fam.nationalId || '').trim();
          const prevName = String(prevHead?.fullName || fam.head || '').trim();
          const alreadyDec = (state.deceased || []).some(d => prevNid && String(d.nationalId ?? '').trim() === prevNid);
          if (!alreadyDec && prevName) {
            const maxRecNo = (state.deceased || []).reduce((mx, x) => Math.max(mx, Number(x.recNo) || 0), 0) + 1;
            state.deceased.unshift({
              id: generateUniqueId(),
              recNo: String(maxRecNo),
              status: 'متوفي',
              name: prevName,
              nationalId: prevNid,
              date: new Date().toISOString().slice(0, 10),
              place: '',
              desc: 'نقل تلقائي عند ترقية الأرملة لرب الأسرة'
            });
          }
          if (prevHead) {
            state.individuals = state.individuals.filter(i => String(i.id) !== String(prevHead.id));
          }
        }
      }

      fam.head = ind.fullName;
      fam.gender = 2;
      fam.marital = 3;
      if (ind.nationalId) fam.nationalId = ind.nationalId;
      if (ind.mobile) fam.mobile = ind.mobile;
      if (ind.dob) fam.dob = ind.dob;
      ind.relation = 0;
      ind.relCode = 0;
      syncFamilyLocalCounts(formNo);
    }

    function handleDivorcedWifeSeparation(ind) {
      if (!ind || Number(ind.gender) !== 2 || Number(ind.marital) !== 4 || Number(ind.relation) !== 1) return false;
      const oldFormNo = ind.formNo;
      syncFemaleToWomenSection(ind);
      ind.formNo = '—';
      ind.relation = '';
      ind.relCode = '';
      if (oldFormNo && oldFormNo !== '—') {
        syncFamilyLocalCounts(oldFormNo);
      }
      return true;
    }

    function handleDeceasedIndividual(rec) {
      if (!rec) return;
      const st = String(rec.status ?? '').trim();
      if (st !== 'متوفي' && st !== 'شهيد') return;

      const mNid = typeof toEnglishDigits === 'function' ? toEnglishDigits(String(rec.nationalId || '')).trim() : String(rec.nationalId || '').trim();
      const normDecName = typeof normalizeCompoundName === 'function' ? normalizeCompoundName(rec.name || '') : (typeof normalizeArabic === 'function' ? normalizeArabic(rec.name || '') : String(rec.name || '').trim());

      let deceasedInd = (state.individuals || []).find(i =>
        (rec.sourceIndId && String(i.id) === String(rec.sourceIndId)) ||
        (mNid && (typeof toEnglishDigits === 'function' ? toEnglishDigits(String(i.nationalId || '')).trim() : String(i.nationalId || '').trim()) === mNid)
      );

      if (!deceasedInd && normDecName) {
        deceasedInd = (state.individuals || []).find(i => {
          const n = typeof normalizeCompoundName === 'function' ? normalizeCompoundName(i.fullName || '') : (typeof normalizeArabic === 'function' ? normalizeArabic(i.fullName || '') : String(i.fullName || '').trim());
          return n && n === normDecName;
        });
      }

      let fam = null;
      if (deceasedInd && deceasedInd.formNo && deceasedInd.formNo !== '—') {
        fam = (state.families || []).find(f => String(f.formNo) === String(deceasedInd.formNo));
      }
      if (!fam && mNid) {
        fam = (state.families || []).find(f => (typeof toEnglishDigits === 'function' ? toEnglishDigits(String(f.nationalId || '')).trim() : String(f.nationalId || '').trim()) === mNid);
      }
      if (!fam && normDecName) {
        fam = (state.families || []).find(f => {
          const h = typeof normalizeCompoundName === 'function' ? normalizeCompoundName(f.head || '') : (typeof normalizeArabic === 'function' ? normalizeArabic(f.head || '') : String(f.head || '').trim());
          return h && h === normDecName;
        });
      }

      const wasHead = (deceasedInd && Number(deceasedInd.relation) === 0) ||
        (fam && mNid && (typeof toEnglishDigits === 'function' ? toEnglishDigits(String(fam.nationalId || '')).trim() : String(fam.nationalId || '').trim()) === mNid) ||
        (fam && normDecName && (typeof normalizeCompoundName === 'function' ? normalizeCompoundName(fam.head || '') : (typeof normalizeArabic === 'function' ? normalizeArabic(fam.head || '') : String(fam.head || '').trim())) === normDecName);

      // تحديد جنس المتوفى (أنثى أم ذكر)
      const isFemale = (deceasedInd && Number(deceasedInd.gender) === 2) || (fam && wasHead && Number(fam.gender) === 2);

      // 1. حذف المتوفى من سجل الأفراد الأحياء
      if (deceasedInd) {
        state.individuals = (state.individuals || []).filter(i => String(i.id) !== String(deceasedInd.id));
      } else if (mNid) {
        state.individuals = (state.individuals || []).filter(i => (typeof toEnglishDigits === 'function' ? toEnglishDigits(String(i.nationalId || '')).trim() : String(i.nationalId || '').trim()) !== mNid);
      } else if (normDecName) {
        state.individuals = (state.individuals || []).filter(i => {
          const n = typeof normalizeCompoundName === 'function' ? normalizeCompoundName(i.fullName || '') : (typeof normalizeArabic === 'function' ? normalizeArabic(i.fullName || '') : String(i.fullName || '').trim());
          return !(n && n === normDecName);
        });
      }

      // 2. حذف المتوفى من سجل المصابين والأسرى لمنع التكرار
      if (mNid) {
        state.injured = (state.injured || []).filter(x => (typeof toEnglishDigits === 'function' ? toEnglishDigits(String(x.nationalId || '')).trim() : String(x.nationalId || '').trim()) !== mNid);
      }
      if (normDecName) {
        state.injured = (state.injured || []).filter(x => {
          const n = typeof normalizeCompoundName === 'function' ? normalizeCompoundName(x.name || '') : (typeof normalizeArabic === 'function' ? normalizeArabic(x.name || '') : String(x.name || '').trim());
          return !(n && n === normDecName);
        });
      }

      // 3. حذف المتوفى من سجل خارج البلاد
      if (mNid || deceasedInd) {
        state.abroad = (state.abroad || []).filter(a =>
          !(deceasedInd && String(a.sourceIndId) === String(deceasedInd.id)) &&
          !(mNid && (typeof toEnglishDigits === 'function' ? toEnglishDigits(String(a.nationalId || '')).trim() : String(a.nationalId || '').trim()) === mNid)
        );
      }

      // 4. تحديث الأوضاع الأسرية للرجال والسيدات
      if (!isFemale) {
        // المتوفى رجل (زوج أو رب أسرة أو فرد متزوج):
        if (fam && wasHead) {
          const wife = (state.individuals || []).find(i =>
            String(i.formNo) === String(fam.formNo) && (Number(i.relation) === 1 || (Number(i.gender) === 2 && Number(i.marital) === 2))
          );
          if (wife) {
            fam.head = wife.fullName;
            if (wife.nationalId) fam.nationalId = wife.nationalId;
            if (wife.mobile) fam.mobile = wife.mobile;
            if (wife.dob) fam.dob = wife.dob;
            fam.gender = 2;
            fam.marital = 3; // تصبح أرملة ربة للأسرة
            fam.isAbroad = Number(wife.isAbroad) === 1 ? 1 : 0;
            fam.headIsAbroad = fam.isAbroad;
            fam.abroadCountry = wife.abroadCountry || '';
            fam.headAbroadCountry = wife.abroadCountry || '';
            wife.relation = 0;
            wife.relCode = 0;
            wife.marital = 3;
            const reasonText = st === 'شهيد' ? 'استشهاد الزوج' : 'وفاة الزوج';
            const noteParts = [
              reasonText,
              rec.date ? 'بتاريخ ' + rec.date : '',
              rec.desc ? '(' + rec.desc + ')' : ''
            ].filter(Boolean);
            syncFemaleToWomenSection(wife, noteParts.join(' '));
          }
        } else if (fam && !wasHead && deceasedInd) {
          // المتوفى فرد ذكر متزوج داخل الأسرة: البحث عن زوجته
          const subWife = (state.individuals || []).find(i =>
            String(i.formNo) === String(fam.formNo) &&
            Number(i.gender) === 2 &&
            (Number(i.relation) === 7 || Number(i.marital) === 2)
          );
          if (subWife) {
            subWife.marital = 3;
            const reasonText = st === 'شهيد' ? 'استشهاد الزوج' : 'وفاة الزوج';
            syncFemaleToWomenSection(subWife, reasonText);
          }
        }
      } else {
        // المتوفاة سيدة (زوجة أو ربة أسرة):
        // حذفها من سجل السيدات
        const wIdx = (state.women || []).findIndex(w => {
          const wNid = typeof toEnglishDigits === 'function' ? toEnglishDigits(String(w.nationalId || '')).trim() : String(w.nationalId || '').trim();
          if (mNid && wNid && mNid === wNid) return true;
          if (deceasedInd && String(w.sourceIndId) === String(deceasedInd.id)) return true;
          const wName = typeof normalizeCompoundName === 'function' ? normalizeCompoundName(w.name || '') : (typeof normalizeArabic === 'function' ? normalizeArabic(w.name || '') : String(w.name || '').trim());
          if (normDecName && wName && normDecName === wName) return true;
          return false;
        });
        if (wIdx !== -1) {
          state.women.splice(wIdx, 1);
        }

        // إذا كانت زوجة لرب الأسرة، يصبح الزوج أرملاً
        if (fam) {
          const husband = (state.individuals || []).find(i =>
            String(i.formNo) === String(fam.formNo) && Number(i.relation) === 0
          );
          if (husband) {
            husband.marital = 3;
            fam.marital = 3;
          }
        }
      }

      if (fam) {
        syncFamilyLocalCounts(fam.formNo);
      }

      // 5. تحديث سجل الأيتام تلقائياً لكافة الأبناء القصر (أقل من 18 عاماً)
      if (typeof syncOrphansFromRecords === 'function') {
        try {
          syncOrphansFromRecords(false);
        } catch (e) {
          console.warn('syncOrphansFromRecords auto-trigger warning:', e);
        }
      }
    }

    const MAP_REL = { 0: 'رب الأسرة', 1: 'زوج/زوجة', 2: 'ابن/ابنة', 3: 'أب/أم', 4: 'أخ/أخت', 6: 'حفيد/ة', 7: 'زوجة ابن', 8: 'صهر', 9: 'كنة', 10: 'حفيد' };
    const MAP_HOUSING_TYPE = { 1: 'منزل مستقل', 2: 'شقة سكنية', 3: 'حاصل / غرفة / أخرى' };
    const MAP_TENURE = { 1: 'ملك', 2: 'إيجار', 3: 'أخرى / مشترك' };
    const MAP_HOUSING_NAT = { 1: 'باطون مسلح', 2: 'أسبست / زينكو' };
    const MAP_HOUSING_COND = { 1: 'جيد', 2: 'متوسط', 3: 'سيء / متضرر' };
    const MAP_YES_NO = { 1: 'نعم', 2: 'لا', 0: 'غير محدد' };
    const MAP_AID_TYPE = { 0: 'لا يوجد', 1: 'نقدية', 2: 'عينية', 3: 'نقدية وعينية', 4: 'أخرى' };
    const MAP_EDU_LEVEL = { 0: 'دون سن التعليم', 1: 'ابتدائي', 2: 'إعدادي', 3: 'ثانوي', 4: 'ثانوية عامة', 5: 'دبلوم', 6: 'بكالوريوس', 7: 'ماجستير', 8: 'دكتوراه' };
    const MAP_ENROLLED = { 0: 'غير ملتحق (طفل)', 1: 'ملتحق حالياً', 2: 'منقطع / غير ملتحق', 3: 'متخرج', 4: 'أمي' };
    const MAP_DIFF_CAT = { 0: 'لا يوجد', 1: 'حركية', 2: 'بصرية', 3: 'سمعية / نطق', 4: 'ذهنية', 5: 'نفسية', 6: 'متعددة', 7: 'أخرى محددة' };

    const isMobileInitial = window.innerWidth < 768;

    let state = {
      isAdmin: false,
      adminToken: '',
      pendingEdits: [],
      localUnapprovedEdits: [],
      pendingSubmitQueue: [],
      welcomeSettings: { enabled: false, message: 'مرحباً بكم في سجل الأسر والأفراد التفاعلي.' },
      families: [],
      individuals: [],
      abroad: [],
      women: [],
      deceased: [],
      injured: [],
      orphans: [],
      excludedOrphanIds: [],
      branches: JSON.parse(JSON.stringify(DEFAULT_BRANCHES)),
      jobs: JSON.parse(JSON.stringify(DEFAULT_JOBS)),
      specs: JSON.parse(JSON.stringify(DEFAULT_SPECS)),
      diffs: JSON.parse(JSON.stringify(DEFAULT_DIFFS)),
      modCount: 0,
      activeTab: 'dashboard',
      hCond: '',
      fView: isMobileInitial ? 'cards' : 'table',
      iView: isMobileInitial ? 'cards' : 'table',
      sView: isMobileInitial ? 'cards' : 'table',
      eView: isMobileInitial ? 'cards' : 'table',
      wView: isMobileInitial ? 'cards' : 'table',
      womView: isMobileInitial ? 'cards' : 'table',
      hView: isMobileInitial ? 'cards' : 'table',
      aView: isMobileInitial ? 'cards' : 'table',
      decView: isMobileInitial ? 'cards' : 'table',
      injView: isMobileInitial ? 'cards' : 'table',
      prisView: isMobileInitial ? 'cards' : 'table',
      orpView: isMobileInitial ? 'cards' : 'table',
      fPage: 1,
      iPage: 1,
      aPage: 1,
      sPage: 1, ePage: 1, hPage: 1, wPage: 1, womPage: 1, decPage: 1, injPage: 1, prisPage: 1, orpPage: 1,
      orpWomanFilter: null,
      pageSize: 20,
      charts: {}
    };
    window.state = state;

    const SECTIONS_CONFIG = [
      { id: 'dashboard', name: 'نظرة عامة', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>' },
      { id: 'families', name: 'الأسر', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
      { id: 'individuals', name: 'الأفراد', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
      { id: 'special', name: 'الصعوبات', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>' },
      { id: 'education', name: 'التعليم', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>' },
      { id: 'housing', name: 'السكن', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
      { id: 'work', name: 'العمل', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>' },
      { id: 'women', name: 'سيدات', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>' },
      { id: 'deceased', name: 'شهداء', icon: '<svg class="w-4 h-4 shrink-0 text-rose-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>' },
      { id: 'orphans', name: 'الأيتام', icon: '<svg class="w-4 h-4 shrink-0 text-teal-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>' },
      { id: 'injured', name: 'المصابين', icon: '<svg class="w-4 h-4 shrink-0 text-amber-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>' },
      { id: 'prisoners', name: 'الأسرى', icon: '<svg class="w-4 h-4 shrink-0 text-purple-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' },
      { id: 'abroad', name: 'خارج البلاد', icon: '<svg class="w-4 h-4 shrink-0 text-sky-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>' },
      { id: 'approvals', name: 'الطلبات', adminOnly: true, icon: '<svg class="w-4 h-4 shrink-0 text-amber-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect width="6" height="4" x="9" y="3" rx="1"/><path d="m9 14 2 2 4-4"/></svg>' }
    ];

    // =========================================================================
    // إدارة الصلاحيات وثبات الجلسة (Admin / User)
    // =========================================================================
    function saveAdminSession(token, expiresAt = null) {
      const exp = expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const obj = { isAdmin: true, token: String(token), expiresAt: exp, savedAt: new Date().toISOString() };
      try { sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(obj)); } catch(e) {}
    }

    function loadAdminSession() {
      try {
        localStorage.removeItem(ADMIN_SESSION_KEY);
        const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const expMs = parsed && parsed.expiresAt ? new Date(parsed.expiresAt).getTime() : 0;
          if (parsed && parsed.isAdmin && parsed.token && expMs > Date.now()) {
            state.isAdmin = true;
            state.adminToken = String(parsed.token);
            return true;
          }
        }
      } catch(e) {}
      clearAdminSession();
      return false;
    }

    function clearAdminSession() {
      try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch(e) {}
      try { localStorage.removeItem(ADMIN_SESSION_KEY); } catch(e) {}
      state.isAdmin = false;
      state.adminToken = '';
      state.pendingEdits = [];
    }

    function updateRoleUI() {
      document.body.classList.toggle('is-admin', state.isAdmin);
      const badge = document.getElementById('roleStatusBadge');
      const dot = document.getElementById('roleStatusDot');
      const txt = document.getElementById('roleStatusText');
      if (badge && dot && txt) {
        if (state.isAdmin) {
          badge.className = 'admin-only inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-emerald-300 bg-emerald-50 text-[11px] font-medium text-emerald-800 shadow-2xs';
          dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse';
          txt.textContent = 'وضع المدير';
          badge.classList.remove('hidden');
        } else {
          badge.className = 'hidden';
          dot.className = 'w-1.5 h-1.5 rounded-full bg-slate-400';
          txt.textContent = 'مستخدم';
          badge.classList.add('hidden');
        }
      }
      if (!state.isAdmin && state.activeTab === 'approvals') {
        switchTab('dashboard');
      }
      updatePendingBadges();
      syncWelcomeControlsUI();
      renderJhMenuItems();
    }

    function updatePendingBadges() {
      const pendingCount = state.isAdmin ? (state.pendingEdits || []).filter(r => r.status === 'pending').length : 0;
      ['desktopPendingBadge', 'mobileMorePendingBadge', 'menuApprovalsPendingBadge'].forEach(bid => {
        const el = document.getElementById(bid);
        if (el) {
          el.textContent = String(pendingCount);
          el.classList.toggle('hidden', pendingCount === 0);
        }
      });
      const dotEl = document.getElementById('mobileMorePendingDot');
      if (dotEl) dotEl.classList.toggle('hidden', !state.isAdmin || pendingCount === 0);
      const alertBox = document.getElementById('dashboardPendingAlert');
      const alertCnt = document.getElementById('dashboardPendingCount');
      if (alertBox && alertCnt) {
        alertCnt.textContent = String(pendingCount);
        alertBox.classList.toggle('hidden', !state.isAdmin || pendingCount === 0);
      }
    }

    // =========================================================================
    // التخزين المحلي والمزامنة السحابية (IndexedDB + LocalStorage + Apps Script)
    // =========================================================================
    const STORAGE_KEY = 'AbuHazem_FamilyRegistry_Data_v2';
    const DB_NAME = 'AbuHazemFamilyRegistryDB';
    const DB_VER = 1;
    const STORE_NAME = 'registry_store';

    function openDB() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject('No IndexedDB');
        const req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    function loadLocalQueues() {
      try {
        const uRaw = localStorage.getItem(LOCAL_UNAPPROVED_KEY);
        state.localUnapprovedEdits = uRaw ? JSON.parse(uRaw) : [];
      } catch(e) { state.localUnapprovedEdits = []; }
      try {
        const qRaw = localStorage.getItem(PENDING_QUEUE_KEY);
        state.pendingSubmitQueue = qRaw ? JSON.parse(qRaw) : [];
      } catch(e) { state.pendingSubmitQueue = []; }
    }

    function saveLocalQueues() {
      try { localStorage.setItem(LOCAL_UNAPPROVED_KEY, JSON.stringify(state.localUnapprovedEdits || [])); } catch(e) {}
      try { localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(state.pendingSubmitQueue || [])); } catch(e) {}
    }

    function migrateBranchesAndDob() {
      let changed = false;
      if (!state.branches || typeof state.branches !== 'object') {
        state.branches = JSON.parse(JSON.stringify(DEFAULT_BRANCHES));
        changed = true;
      }
      Object.entries(DEFAULT_BRANCHES || {}).forEach(([k, v]) => {
        if (!state.branches[k]) { state.branches[k] = v; changed = true; }
      });
      return changed;
    }

    function sanitizeAllEnglishDigits(obj) {
      if (typeof obj === 'string') return toEnglishDigits(obj);
      if (Array.isArray(obj)) return obj.map(sanitizeAllEnglishDigits);
      if (obj !== null && typeof obj === 'object') {
        for (const k in obj) obj[k] = sanitizeAllEnglishDigits(obj[k]);
      }
      return obj;
    }

    function applyLoadedData(saved) {
      if (saved && typeof saved === 'object') sanitizeAllEnglishDigits(saved);
      state.families = Array.isArray(saved.families) ? saved.families : [];
      state.individuals = Array.isArray(saved.individuals) ? saved.individuals : [];
      state.abroad = Array.isArray(saved.abroad) ? saved.abroad : [];
      state.women = Array.isArray(saved.women) ? saved.women : [];

      if (Array.isArray(saved.deceased) || Array.isArray(saved.injured)) {
        state.deceased = Array.isArray(saved.deceased) ? saved.deceased : [];
        state.injured = Array.isArray(saved.injured) ? saved.injured : [];
      } else if (Array.isArray(saved.martyrs)) {
        state.deceased = [];
        state.injured = [];
        saved.martyrs.forEach(m => {
          const st = String(m.status || m.state || '').trim();
          if (st === 'شهيد' || st === 'متوفي') state.deceased.push(m);
          else state.injured.push(m);
        });
      } else {
        state.deceased = [];
        state.injured = [];
      }

      state.orphans = Array.isArray(saved.orphans) ? saved.orphans : [];
      state.excludedOrphanIds = Array.isArray(saved.excludedOrphanIds) ? saved.excludedOrphanIds.map(x => toEnglishDigits(String(x)).trim()).filter(Boolean) : [];
      if (saved.branches && Object.keys(saved.branches).length) state.branches = saved.branches;
      if (saved.jobs && Object.keys(saved.jobs).length) state.jobs = saved.jobs;
      if (saved.specs && Object.keys(saved.specs).length) state.specs = saved.specs;
      if (saved.diffs && Object.keys(saved.diffs).length) state.diffs = saved.diffs;
      if (saved.welcomeSettings && typeof saved.welcomeSettings === 'object') {
        const en = saved.welcomeSettings.enabled !== undefined ? saved.welcomeSettings.enabled : saved.welcomeSettings.welcome_enabled;
        const msg = saved.welcomeSettings.message !== undefined ? saved.welcomeSettings.message : saved.welcomeSettings.welcome_message;
        const isEn = Boolean(en === true || en === 'true' || en === 1 || en === '1');
        state.welcomeSettings = {
          enabled: isEn,
          message: msg || '',
          welcome_enabled: isEn,
          welcome_message: msg || ''
        };
      } else if (saved.welcome_enabled !== undefined || saved.welcome_message !== undefined) {
        const isEn = Boolean(saved.welcome_enabled === true || saved.welcome_enabled === 'true' || saved.welcome_enabled === 1 || saved.welcome_enabled === '1');
        const msg = saved.welcome_message || '';
        state.welcomeSettings = {
          enabled: isEn,
          message: msg,
          welcome_enabled: isEn,
          welcome_message: msg
        };
      }
      try { localStorage.removeItem('app_custom_icon_v1'); } catch(e) {}
      if (saved.maps) {
        const mapTargets = { rel: MAP_REL, housingType: MAP_HOUSING_TYPE, tenure: MAP_TENURE, housingNat: MAP_HOUSING_NAT, housingCond: MAP_HOUSING_COND, aidType: MAP_AID_TYPE, eduLevel: MAP_EDU_LEVEL, enrolled: MAP_ENROLLED, diffCat: MAP_DIFF_CAT };
        Object.entries(saved.maps).forEach(([k, v]) => { if (mapTargets[k] && v) { Object.keys(mapTargets[k]).forEach(dk => delete mapTargets[k][dk]); Object.assign(mapTargets[k], v); } });
      }
      state.modCount = saved.modCount || 0;
      migrateBranchesAndDob();
      refreshAllAges();
      reconcileLegacyData();
      if (typeof deduplicateIndividualsState === 'function') deduplicateIndividualsState();
      updateModBadge();
    }

    async function loadStateFromStorage() {
      loadLocalQueues();
      try {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const saved = await new Promise((res, rej) => {
          const r = store.get('appData');
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        });
        if (saved && (Array.isArray(saved.families) || Array.isArray(saved.individuals) || Array.isArray(saved.abroad))) {
          applyLoadedData(saved);
          return;
        }
      } catch (e) {}

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved && (Array.isArray(saved.families) || Array.isArray(saved.individuals) || Array.isArray(saved.abroad))) {
            applyLoadedData(saved);
            return;
          }
        }
      } catch (e) {}

      state.families = [];
      state.individuals = [];
      state.abroad = [];
      state.women = [];
      state.deceased = [];
      state.injured = [];
      state.orphans = [];
      state.excludedOrphanIds = [];
      state.branches = JSON.parse(JSON.stringify(DEFAULT_BRANCHES));
      state.jobs = JSON.parse(JSON.stringify(DEFAULT_JOBS));
      state.specs = JSON.parse(JSON.stringify(DEFAULT_SPECS));
      state.diffs = JSON.parse(JSON.stringify(DEFAULT_DIFFS));
      state.modCount = 0;
      refreshAllAges();
      updateModBadge();
    }

    const saveStateToDB = saveStateToStorage;
    async function saveStateToStorage() {
      const payload = {
        appName: 'سجل الأسر والأفراد',
        version: '3.0',
        families: state.families,
        individuals: state.individuals,
        abroad: state.abroad,
        women: state.women,
        deceased: state.deceased,
        injured: state.injured,
        orphans: state.orphans,
        excludedOrphanIds: state.excludedOrphanIds,
        branches: state.branches,
        jobs: state.jobs,
        specs: state.specs,
        diffs: state.diffs,
        welcomeSettings: state.welcomeSettings,
        maps: {
          rel: MAP_REL, housingType: MAP_HOUSING_TYPE, tenure: MAP_TENURE,
          housingNat: MAP_HOUSING_NAT, housingCond: MAP_HOUSING_COND,
          aidType: MAP_AID_TYPE, eduLevel: MAP_EDU_LEVEL,
          enrolled: MAP_ENROLLED, diffCat: MAP_DIFF_CAT
        },
        modCount: state.modCount,
        updatedAt: new Date().toISOString()
      };

      let idbSaved = false;
      try {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(payload, 'appData');
        idbSaved = true;
      } catch (e) {}

      // إذا نجح الحفظ في IndexedDB (غير متزامن وسريع)، نتجنب تجميد المتصفح بكتابة مصفوفة ضخمة متزامنة في LocalStorage
      if (!idbSaved) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); } catch (e) {}
      } else {
        try {
          localStorage.setItem(STORAGE_KEY + '_meta', JSON.stringify({
            updatedAt: payload.updatedAt,
            modCount: payload.modCount,
            familiesCount: (state.families || []).length,
            individualsCount: (state.individuals || []).length
          }));
        } catch (e) {}
      }
      updateModBadge();
    }

    function updateModBadge() {
      const b = document.getElementById('mod-badge');
      if (!b) return;
      if (state.modCount > 0) { b.textContent = state.modCount; b.classList.remove('hidden'); }
      else b.classList.add('hidden');
    }

    // =========================================================================
    // دوال التواصل مع Google Apps Script (GET / POST) ودمج التعديلات المحلية
    // =========================================================================
    function setCloudIndicator(text, color = 'emerald') {
      const dot = document.getElementById('cloudStatusDot');
      const lbl = document.getElementById('cloudStatusLabel');
      if (lbl) lbl.textContent = text;
      if (dot) {
        dot.className = `w-2 h-2 rounded-full inline-block ${color === 'amber' ? 'bg-amber-500 animate-pulse' : (color === 'rose' ? 'bg-rose-500' : 'bg-emerald-500')}`;
      }
    }

    async function callGasPost(payload) {
      const url = getGasUrl();
      if (!url) return { ok: false, noUrl: true, error: 'لم يتم ضبط رابط Google Apps Script' };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json && json.sessionExpired && state.isAdmin) {
        clearAdminSession();
        updateRoleUI();
        showToast('انتهت صلاحية جلسة المدير، يرجى تسجيل الدخول مجدداً');
      }
      return json;
    }

    const CLIENT_SESSION_KEY = 'AbuHazem_ClientToken_v1';
    const recentRequestFingerprints = new Map();

    function getClientSessionToken() {
      try {
        let tok = sessionStorage.getItem(CLIENT_SESSION_KEY);
        if (!tok) {
          tok = 'CLT-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
          sessionStorage.setItem(CLIENT_SESSION_KEY, tok);
        }
        return tok;
      } catch (e) {
        return 'CLT-' + Date.now();
      }
    }

    function sanitizeRequestValue(val) {
      if (typeof val === 'string') {
        return toEnglishDigits(val)
          .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
          .replace(/<\/?script[^>]*>/gi, '')
          .replace(/javascript:/gi, '')
          .trim()
          .slice(0, 1500);
      }
      if (Array.isArray(val)) return val.map(sanitizeRequestValue);
      if (val !== null && typeof val === 'object') {
        const out = {};
        for (const k of Object.keys(val)) {
          out[k] = sanitizeRequestValue(val[k]);
        }
        return out;
      }
      return val;
    }

    function computeQuickHash(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return (h >>> 0).toString(16).padStart(8, '0');
    }

    function isValidSubmitRequest(reqObj) {
      if (!reqObj || !reqObj.id || !reqObj.sheetName || !reqObj.newData || typeof reqObj.newData !== 'object') return false;
      const meaningfulKeys = Object.keys(reqObj.newData).filter(k => !['id', 'extraUpserts', 'sourceIndId', 'sourceFamId'].includes(k));
      return meaningfulKeys.some(k => {
        const v = reqObj.newData[k];
        return v !== '' && v !== null && v !== undefined;
      });
    }

    function getRequestFingerprint(reqObj) {
      return computeQuickHash(`${reqObj.sheetName}|${reqObj.requestType}|${reqObj.targetId}|${JSON.stringify(reqObj.newData)}`);
    }

    async function buildSignedSubmitPayload(reqItem) {
      const ts = Date.now();
      const nonce = Math.random().toString(36).slice(2, 10) + '_' + ts;
      const clientToken = getClientSessionToken();
      const base = `${reqItem.id}|${reqItem.sheetName}|${reqItem.targetId}|${ts}|${nonce}|${clientToken}`;
      let sig = computeQuickHash(base);
      try {
        if (window.crypto && window.crypto.subtle) {
          const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(base));
          sig = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        }
      } catch (e) {}
      return {
        action: 'submit_request',
        request: reqItem,
        clientToken,
        ts,
        nonce,
        sig
      };
    }

    async function flushPendingSubmitQueue() {
      const url = getGasUrl();
      if (!url || !navigator.onLine || !state.pendingSubmitQueue.length) return;
      const remaining = [];
      for (const reqItem of state.pendingSubmitQueue) {
        try {
          const signedPayload = await buildSignedSubmitPayload(reqItem);
          const resp = await callGasPost(signedPayload);
          if (!resp || (!resp.ok && !resp.duplicate && !resp.invalid)) {
            remaining.push(reqItem);
          }
        } catch (e) {
          remaining.push(reqItem);
        }
      }
      state.pendingSubmitQueue = remaining;
      saveLocalQueues();
    }

    function mergeLocalUnapprovedEdits(resolvedIds = []) {
      if (state.isAdmin || !Array.isArray(state.localUnapprovedEdits) || !state.localUnapprovedEdits.length) return;
      const resolvedSet = new Set((resolvedIds || []).map(String));
      const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
      const nowMs = Date.now();
      const sheetMap = {
        Families: 'families',
        Individuals: 'individuals',
        Abroad: 'abroad',
        Women: 'women',
        Deceased: 'deceased',
        Injured: 'injured',
        Orphans: 'orphans'
      };
      const remainingLocal = [];
      state.localUnapprovedEdits.forEach(edit => {
        if (edit.requestId && resolvedSet.has(String(edit.requestId))) return;
        const subMs = edit.submittedAt ? new Date(edit.submittedAt).getTime() : 0;
        if (subMs && (nowMs - subMs) > maxAgeMs) return;
        const arrKey = sheetMap[edit.sheetName];
        if (!arrKey || !edit.newData) return;
        const arr = state[arrKey];
        const idx = arr.findIndex(x => String(x.id) === String(edit.targetId));
        if (idx !== -1) {
          const cloudRec = arr[idx];
          const coreKeys = ['head', 'fullName', 'name', 'nationalId', 'status', 'membersCount', 'mobile', 'country', 'marital', 'hasDiff', 'eduLevel', 'work'];
          const presentKeys = coreKeys.filter(k => edit.newData[k] !== undefined);
          const isAlreadyApproved = presentKeys.length > 0 && presentKeys.every(k =>
            String(cloudRec[k] ?? '').trim() === String(edit.newData[k] ?? '').trim()
          );
          if (!isAlreadyApproved) {
            arr[idx] = Object.assign({}, cloudRec, edit.newData);
            remainingLocal.push(edit);
          }
        } else {
          arr.unshift(edit.newData);
          remainingLocal.push(edit);
        }
        if (Array.isArray(edit.extraUpserts)) {
          edit.extraUpserts.forEach(op => {
            const k = sheetMap[op.sheetName];
            if (k && Array.isArray(op.records)) {
              op.records.forEach(r => {
                const i2 = state[k].findIndex(x => String(x.id) === String(r.id));
                if (i2 !== -1) state[k][i2] = Object.assign({}, state[k][i2], r);
                else state[k].unshift(r);
              });
            }
          });
        }
      });
      state.localUnapprovedEdits = remainingLocal;
      saveLocalQueues();
    }

    async function syncFromCloud(showNotification = true) {
      const url = getGasUrl();
      if (!url) {
        if (showNotification) showToast('يرجى ضبط رابط Google Apps Script أولاً');
        return false;
      }
      if (!navigator.onLine) {
        setCloudIndicator('وضع عدم الاتصال', 'amber');
        if (showNotification) showToast('لا يوجد اتصال بالإنترنت حالياً');
        return false;
      }
      setCloudIndicator('جاري المزامنة...', 'amber');
      try {
        await flushPendingSubmitQueue();
        let data;
        if (state.isAdmin && state.adminToken) {
          data = await callGasPost({ action: 'get_admin_data', token: state.adminToken });
        } else {
          const res = await fetch(url);
          data = await res.json();
        }
        if (!data || !data.ok) {
          setCloudIndicator('خطأ في المزامنة', 'rose');
          if (showNotification) showToast(data?.error || 'تعذر جلب البيانات من السحابة');
          return false;
        }
        applyLoadedData(data);
        if (state.isAdmin && Array.isArray(data.pendingEdits)) {
          state.pendingEdits = data.pendingEdits;
        } else if (!state.isAdmin) {
          state.pendingEdits = [];
          mergeLocalUnapprovedEdits(Array.isArray(data.resolvedRequestIds) ? data.resolvedRequestIds : []);
        }
        await saveStateToStorage();
        updatePendingBadges();
        syncWelcomeControlsUI();
        refreshAll();
        if (typeof checkAndTriggerWelcomeModal === 'function') checkAndTriggerWelcomeModal();
        setCloudIndicator('متزامن مع السحابة', 'emerald');
        if (showNotification) showToast('تم تحديث البيانات من السحابة بنجاح');
        return true;
      } catch (err) {
        setCloudIndicator('تعذر الاتصال بالسحابة', 'rose');
        if (showNotification) showToast('تعذر الاتصال بالسحابة؛ يتم العمل بالنسخة المحلية');
        return false;
      }
    }

    function sendSilentRequestToCloud(reqObj) {
      const cleanReq = sanitizeRequestValue(reqObj);
      if (!isValidSubmitRequest(cleanReq)) return;
      const fp = getRequestFingerprint(cleanReq);
      const now = Date.now();
      const lastSent = recentRequestFingerprints.get(fp) || 0;
      const inQueue = (state.pendingSubmitQueue || []).some(item => getRequestFingerprint(item) === fp);
      if (inQueue || (now - lastSent) < 60000) return;
      recentRequestFingerprints.set(fp, now);
      state.pendingSubmitQueue.push(cleanReq);
      saveLocalQueues();
      if (navigator.onLine && getGasUrl()) {
        flushPendingSubmitQueue();
      }
    }

    function sendAdminBundleToCloud(upserts = [], deletes = [], dictionaries = []) {
      if (!state.isAdmin || !state.adminToken || !getGasUrl() || !navigator.onLine) return;
      callGasPost({
        action: 'sync_bundle',
        token: state.adminToken,
        upserts,
        deletes,
        dictionaries,
        excludedOrphanIds: state.excludedOrphanIds || []
      }).catch(() => {});
    }

    // =========================================================================
    // شاشة الطلبات للمدير (Approvals UI & Diff Table)
    // =========================================================================
    const FIELD_LABELS_AR = {
      formNo: 'رقم الاستمارة', branch: 'الفرع', head: 'رب الأسرة', fullName: 'الاسم الكامل',
      name: 'الاسم', nationalId: 'رقم الهوية', mobile: 'الجوال', dob: 'تاريخ الميلاد',
      age: 'العمر', gender: 'الجنس', marital: 'الحالة الاجتماعية', neighborhood: 'الحي',
      address: 'العنوان', owner: 'صاحب المبنى', floors: 'عدد الطوابق', units: 'الأسر بالوحدة',
      membersCount: 'عدد أفراد العائلة', males: 'عدد الذكور', females: 'عدد الإناث',
      housingType: 'نوع السكن', tenure: 'حيازة السكن', housingNature: 'طبيعة السكن',
      housingCondition: 'حالة السكن', aid: 'المساعدات', aidType: 'نوع المساعدات',
      cashSource: 'مصدر المساعدة النقدية', inkindSource: 'مصدر المساعدة العينية',
      income: 'الدخل الشهري', edu: 'التعليم', eduLevel: 'المستوى التعليمي',
      eduStatus: 'الحالة التعليمية', specCode: 'التخصص العلمي', work: 'حالة العمل',
      workPlace: 'مكان العمل', jobCode: 'المهنة / طبيعة العمل', hasDiff: 'صعوبة صحية',
      diffType: 'نوع الصعوبة', diffOther: 'تفاصيل الصعوبة', isAbroad: 'مقيم بالخارج',
      abroadCountry: 'بلد الإقامة بالخارج', headIsAbroad: 'رب الأسرة بالخارج',
      headAbroadCountry: 'بلد إقامة رب الأسرة', country: 'البلد', status: 'الحالة',
      notes: 'ملاحظات', date: 'التاريخ', place: 'المكان', desc: 'الوصف',
      recNo: 'الرقم', relation: 'صلة القرابة'
    };

    function formatFieldValForDiff(key, val) {
      if (val === null || val === undefined || val === '') return '—';
      if (key === 'branch') return decodeBranch(val);
      if (key === 'jobCode') return decodeJob(val);
      if (key === 'specCode') return decodeSpec(val);
      if (key === 'gender') return MAP_GENDER[val] || val;
      if (key === 'marital') return decodeMarital(val);
      if (key === 'relation') return MAP_REL[val] || val;
      if (key === 'housingType') return MAP_HOUSING_TYPE[val] || val;
      if (key === 'tenure') return MAP_TENURE[val] || val;
      if (key === 'housingNature') return MAP_HOUSING_NAT[val] || val;
      if (key === 'housingCondition') return MAP_HOUSING_COND[val] || val;
      if (key === 'eduLevel' || key === 'eduStatus' || key === 'edu') return MAP_EDU_LEVEL[val] || val;
      if (key === 'aidType') return MAP_AID_TYPE[val] || val;
      if (key === 'work') return Number(val) === 1 ? 'يعمل' : 'لا يعمل';
      if (key === 'hasDiff' || key === 'isAbroad' || key === 'headIsAbroad' || key === 'aid') return Number(val) === 1 ? 'نعم' : 'لا';
      return toEnglishDigits(String(val));
    }

    function buildRequestSmartAnalysis(req, oldD, newD, changedKeys) {
      const isCreate = req.requestType === 'create';
      const titleName = newD.head || newD.fullName || newD.name || req.targetId || 'سجل';
      const alerts = [];
      const parts = [];

      if (isCreate) {
        return {
          summary: `قام المستخدم بإضافة سجل جديد في قسم ${req.section || req.sheetName}: "${titleName}".`,
          alerts: []
        };
      }

      if (oldD.head && newD.head && String(oldD.head).trim() !== String(newD.head).trim()) {
        parts.push(`تعيين "${newD.head}" كرب أسرة بدلاً من "${oldD.head}"`);
        alerts.push({ text: 'تنبيه: تغيير رب الأسرة', cls: 'bg-rose-50 text-rose-700 border-rose-300' });
      }
      if (String(oldD.nationalId || '').trim() !== String(newD.nationalId || '').trim()) {
        parts.push('تعديل رقم الهوية');
        alerts.push({ text: 'تنبيه: تعديل رقم الهوية', cls: 'bg-amber-50 text-amber-800 border-amber-300' });
      }
      if (oldD.membersCount !== undefined && newD.membersCount !== undefined && Number(newD.membersCount) !== Number(oldD.membersCount)) {
        const diff = Number(newD.membersCount) - Number(oldD.membersCount);
        if (diff < 0) {
          parts.push(`حذف ${Math.abs(diff)} فرد/أفراد`);
          alerts.push({ text: 'تنبيه: نقص عدد الأفراد (حذف فرد)', cls: 'bg-rose-50 text-rose-700 border-rose-300' });
        } else {
          parts.push(`إضافة ${diff} فرد/أفراد`);
        }
      }

      const otherChangedLabels = changedKeys
        .filter(k => !['head', 'nationalId', 'membersCount'].includes(k))
        .slice(0, 4)
        .map(k => FIELD_LABELS_AR[k] || k);
      if (otherChangedLabels.length) {
        parts.push(`تحديث (${otherChangedLabels.join('، ')})`);
      }

      const summary = parts.length
        ? `قام المستخدم بـ ${parts.join('، ')}.`
        : `قام المستخدم بمراجعة بيانات "${titleName}" دون تغيير جوهري.`;
      return { summary, alerts };
    }

    function renderApprovals() {
      if (!state.isAdmin) return;
      const container = document.getElementById('approvalsListContainer');
      const noMsg = document.getElementById('noApprovalsMsg');
      const filter = document.getElementById('approvalsStatusFilter')?.value || 'pending';
      const list = (state.pendingEdits || []).filter(r => filter === 'all' || r.status === filter);
      if (!list.length) {
        container.innerHTML = '';
        noMsg.classList.remove('hidden');
        return;
      }
      noMsg.classList.add('hidden');
      container.innerHTML = list.map(req => {
        const isCreate = req.requestType === 'create';
        const statusLabel = req.status === 'pending' ? 'قيد المراجعة' : (req.status === 'approved' ? 'معتمد' : 'مرفوض');
        const statusCls = req.status === 'pending' ? 'border-amber-400 text-amber-800' : (req.status === 'approved' ? 'border-emerald-400 text-emerald-800' : 'border-rose-400 text-rose-800');
        const typeCls = isCreate ? 'border-emerald-300 text-emerald-800' : 'border-sky-300 text-sky-800';
        const oldD = req.oldData || {};
        const newD = req.newData || {};
        const titleName = newD.head || newD.fullName || newD.name || req.targetId || 'سجل';

        const keys = Array.from(new Set([...Object.keys(oldD), ...Object.keys(newD)]))
          .filter(k => !['id', 'sourceIndId', 'sourceFamId', 'extraUpserts', 'relCode', 'enrolled', '_snapshot'].includes(k));

        const changedKeys = keys.filter(k => String(oldD[k] ?? '') !== String(newD[k] ?? ''));
        const unchangedKeys = keys.filter(k => String(oldD[k] ?? '') === String(newD[k] ?? ''));
        const analysis = buildRequestSmartAnalysis(req, oldD, newD, changedKeys);

        let diffHtml = '';
        if (isCreate) {
          diffHtml = `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
            ${keys.filter(k => newD[k] !== '' && newD[k] !== undefined && newD[k] !== null).map(k => `
              <div><span class="text-slate-400 block">${escapeHtml(FIELD_LABELS_AR[k] || k)}:</span><span class="text-slate-800">${escapeHtml(formatFieldValForDiff(k, newD[k]))}</span></div>
            `).join('')}
          </div>`;
        } else {
          const buildRows = (keyList, isExtra) => keyList.map(k => {
            const ov = formatFieldValForDiff(k, oldD[k]);
            const nv = formatFieldValForDiff(k, newD[k]);
            const changed = String(oldD[k] ?? '') !== String(newD[k] ?? '');
            return `<tr class="${changed ? 'bg-amber-50/70' : ''} ${isExtra ? 'unchanged-row hidden' : ''}">
              <td class="p-2 text-slate-600">${escapeHtml(FIELD_LABELS_AR[k] || k)}</td>
              <td class="p-2 text-slate-500">${escapeHtml(ov)}</td>
              <td class="p-2 ${changed ? 'text-emerald-800' : 'text-slate-700'}">${escapeHtml(nv)} ${changed ? '<span class="text-[10px] text-amber-700">(تعديل)</span>' : ''}</td>
            </tr>`;
          }).join('');

          diffHtml = `<div class="space-y-2">
            <div class="overflow-x-auto rounded-xl border border-slate-200">
              <table class="w-full text-right text-xs" style="min-width: 500px;">
                <thead class="text-slate-700 border-b border-slate-200">
                  <tr><th class="p-2">الحقل</th><th class="p-2">البيانات القديمة</th><th class="p-2">البيانات الجديدة المقترحة</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${changedKeys.length ? buildRows(changedKeys, false) : '<tr><td colspan="3" class="p-3 text-center text-slate-400">لا توجد تغييرات في الحقول النصية</td></tr>'}
                  ${buildRows(unchangedKeys, true)}
                </tbody>
              </table>
            </div>
            ${unchangedKeys.length ? `<button type="button" data-toggle-unchanged="${escapeHtml(req.id)}" class="text-[11px] text-sky-700 hover:underline px-1 cursor-pointer">عرض باقي الحقول غير المتغيرة (<span class="num">${unchangedKeys.length}</span>)</button>` : ''}
          </div>`;
        }

        return `
          <div class="req-card bg-white p-4 rounded-2xl border border-slate-200 border-t-4 border-t-amber-500 shadow-sm space-y-3 text-xs" data-req-card="${escapeHtml(req.id)}">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="space-y-0.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full border text-[11px] ${typeCls}">${isCreate ? 'إضافة جديدة' : 'تعديل بيانات'}</span>
                  <span class="px-2.5 py-0.5 rounded-full border border-slate-300 text-slate-700 text-[11px]">${escapeHtml(req.section || req.sheetName)}</span>
                  <span class="text-slate-900 text-sm">${escapeHtml(titleName)}</span>
                </div>
                <p class="text-[11px] text-slate-500 num">المرسل: ${escapeHtml(req.submittedBy || 'مستخدم')} | التاريخ: ${escapeHtml(formatDob(req.submittedAt))} ${escapeHtml(String(req.submittedAt || '').slice(11, 16))}</p>
              </div>
              <span class="px-2.5 py-1 rounded-full border text-[11px] ${statusCls}">${statusLabel}</span>
            </div>
            <div class="p-2.5 rounded-xl bg-sky-50/60 border border-sky-200 space-y-1.5">
              <p class="text-xs text-slate-800 leading-relaxed">${escapeHtml(analysis.summary)}</p>
              ${analysis.alerts.length ? `<div class="flex flex-wrap gap-1.5">${analysis.alerts.map(a => `<span class="px-2 py-0.5 rounded-full border text-[11px] ${a.cls}">${escapeHtml(a.text)}</span>`).join('')}</div>` : ''}
            </div>
            ${diffHtml}
            ${req.status === 'pending' ? `
              <div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                <button type="button" data-req-action="reject" data-req-id="${escapeHtml(req.id)}" class="px-3.5 py-1.5 rounded-xl border border-rose-500 text-rose-700 hover:bg-rose-50 text-xs cursor-pointer">رفض الطلب</button>
                <button type="button" data-req-action="approve" data-req-id="${escapeHtml(req.id)}" class="px-4 py-1.5 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs cursor-pointer">اعتماد وموافقة</button>
              </div>` : `
              <p class="text-[11px] text-slate-500 num">تمت المراجعة: ${escapeHtml(formatDob(req.reviewedAt))}</p>
            `}
          </div>`;
      }).join('');
    }

    async function approveRequest(reqId) {
      if (!state.isAdmin) return;
      const req = (state.pendingEdits || []).find(r => r.id === reqId && r.status === 'pending');
      if (!req) return;
      const sheetMap = {
        Families: 'families',
        Individuals: 'individuals',
        Abroad: 'abroad',
        Women: 'women',
        Deceased: 'deceased',
        Injured: 'injured',
        Orphans: 'orphans'
      };
      const arrKey = sheetMap[req.sheetName];
      const newD = req.newData;
      const extraUpserts = (newD && Array.isArray(newD.extraUpserts)) ? newD.extraUpserts : [];
      const cleanNewData = Object.assign({}, newD);
      delete cleanNewData.extraUpserts;

      if (getGasUrl() && navigator.onLine) {
        const res = await callGasPost({
          action: 'approve_request',
          token: state.adminToken,
          requestId: req.id,
          sheetName: req.sheetName,
          approvedData: cleanNewData,
          extraUpserts
        });
        if (!res || !res.ok) {
          showToast(res?.error || 'تعذر اعتماد الطلب على السحابة');
          return;
        }
      }

      if (arrKey && cleanNewData) {
        const idx = state[arrKey].findIndex(x => String(x.id) === String(cleanNewData.id));
        if (idx !== -1) state[arrKey][idx] = cleanNewData;
        else state[arrKey].unshift(cleanNewData);
      }
      extraUpserts.forEach(op => {
        const k = sheetMap[op.sheetName];
        if (k && Array.isArray(op.records)) {
          op.records.forEach(r => {
            const i2 = state[k].findIndex(x => String(x.id) === String(r.id));
            if (i2 !== -1) state[k][i2] = r;
            else state[k].unshift(r);
          });
        }
      });

      if (req.sheetName === 'Families' || req.sheetName === 'Individuals') {
        const fNo = (cleanNewData && cleanNewData.formNo) || (req.oldData && req.oldData.formNo);
        if (fNo && fNo !== '—') syncFamilyLocalCounts(fNo);
      }

      req.status = 'approved';
      req.reviewedAt = new Date().toISOString();
      state.localUnapprovedEdits = (state.localUnapprovedEdits || []).filter(e =>
        String(e.requestId || '') !== String(req.id) &&
        !(String(e.targetId) === String(req.targetId) && e.sheetName === req.sheetName)
      );
      saveLocalQueues();
      await saveStateToStorage();
      updatePendingBadges();
      renderApprovals();
      refreshAll();
      showToast('تم اعتماد الطلب وترحيل البيانات للقاعدة الرسمية');
    }

    async function rejectRequest(reqId) {
      if (!state.isAdmin) return;
      const req = (state.pendingEdits || []).find(r => r.id === reqId && r.status === 'pending');
      if (!req) return;
      if (getGasUrl() && navigator.onLine) {
        const res = await callGasPost({
          action: 'reject_request',
          token: state.adminToken,
          requestId: req.id
        });
        if (!res || !res.ok) {
          showToast(res?.error || 'تعذر رفض الطلب على السحابة');
          return;
        }
      }

      const sheetMap = {
        Families: 'families',
        Individuals: 'individuals',
        Abroad: 'abroad',
        Women: 'women',
        Deceased: 'deceased',
        Injured: 'injured',
        Orphans: 'orphans'
      };
      const arrKey = sheetMap[req.sheetName];
      const newD = req.newData || {};
      const extraUpserts = Array.isArray(newD.extraUpserts) ? newD.extraUpserts : [];

      if (req.requestType === 'create') {
        if (arrKey) {
          state[arrKey] = (state[arrKey] || []).filter(x => String(x.id) !== String(req.targetId));
        }
        extraUpserts.forEach(op => {
          const k = sheetMap[op.sheetName];
          if (k && Array.isArray(op.records)) {
            const delIds = new Set(op.records.map(r => String(r.id)));
            state[k] = (state[k] || []).filter(x => !delIds.has(String(x.id)));
          }
        });
        if (req.sheetName === 'Individuals' && newD.formNo && newD.formNo !== '—') {
          syncFamilyLocalCounts(newD.formNo);
        }
      } else if (req.requestType === 'update' && req.oldData) {
        const cleanOld = JSON.parse(JSON.stringify(req.oldData));
        const snap = cleanOld._snapshot || null;
        delete cleanOld._snapshot;

        if (arrKey) {
          const idx = (state[arrKey] || []).findIndex(x => String(x.id) === String(cleanOld.id || req.targetId));
          if (idx !== -1) state[arrKey][idx] = cleanOld;
          else state[arrKey].unshift(cleanOld);
        }

        if (req.sheetName === 'Families') {
          const fNo = String(cleanOld.formNo || newD.formNo || '');
          if (snap) {
            if (Array.isArray(snap.individuals)) {
              const newIndIds = new Set();
              extraUpserts.forEach(op => {
                if (op.sheetName === 'Individuals' && Array.isArray(op.records)) {
                  op.records.forEach(r => newIndIds.add(String(r.id)));
                }
              });
              state.individuals = (state.individuals || []).filter(i =>
                String(i.formNo) !== fNo && !newIndIds.has(String(i.id))
              );
              snap.individuals.forEach(origInd => {
                state.individuals.unshift(JSON.parse(JSON.stringify(origInd)));
              });
            }
            if (Array.isArray(snap.womenIds)) {
              const origWomSet = new Set(snap.womenIds.map(String));
              const famNids = new Set((snap.individuals || []).map(i => String(i.nationalId ?? '').trim()).filter(Boolean));
              const famIndIds = new Set((snap.individuals || []).map(i => String(i.id)));
              state.women = (state.women || []).filter(w =>
                origWomSet.has(String(w.id)) ||
                (!famIndIds.has(String(w.sourceIndId)) && !(w.nationalId && famNids.has(String(w.nationalId).trim())))
              );
            }
            if (Array.isArray(snap.abroadIds)) {
              const origAbrSet = new Set(snap.abroadIds.map(String));
              const famNids = new Set((snap.individuals || []).map(i => String(i.nationalId ?? '').trim()).filter(Boolean));
              const famIndIds = new Set((snap.individuals || []).map(i => String(i.id)));
              state.abroad = (state.abroad || []).filter(a =>
                origAbrSet.has(String(a.id)) ||
                (String(a.sourceFamId) !== String(cleanOld.id) && !famIndIds.has(String(a.sourceIndId)) && !(a.nationalId && famNids.has(String(a.nationalId).trim())))
              );
            }
          }
          if (fNo && fNo !== '—') syncFamilyLocalCounts(fNo);
        } else if (req.sheetName === 'Individuals') {
          if (cleanOld.formNo && cleanOld.formNo !== '—') syncFamilyLocalCounts(cleanOld.formNo);
        }
      }

      req.status = 'rejected';
      req.reviewedAt = new Date().toISOString();
      state.localUnapprovedEdits = (state.localUnapprovedEdits || []).filter(e =>
        String(e.requestId || '') !== String(req.id) &&
        !(String(e.targetId) === String(req.targetId) && e.sheetName === req.sheetName)
      );
      saveLocalQueues();
      await saveStateToStorage();
      updatePendingBadges();
      renderApprovals();
      refreshAll();
      showToast('تم رفض الطلب واستعادة البيانات الأصلية بنجاح');
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      if (!t) return;
      t.textContent = toEnglishDigits(msg);
      t.classList.remove('hidden');
      clearTimeout(t._timer);
      t._timer = setTimeout(() => t.classList.add('hidden'), 3000);
    }

    function normalizeArabic(str) {
      return String(str ?? '')
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .replace(/[٠-٩]/g, d => String.fromCharCode(d.charCodeAt(0) - 1632 + 48))
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
    }

    function normalizeCompoundName(str) {
      return normalizeArabic(str)
        .replace(/\bعبد\s+ال/g, 'عبدال')
        .replace(/\bابو\s+/g, 'ابو')
        .replace(/\s+/g, ' ')
        .trim();
    }
    window.normalizeCompoundName = normalizeCompoundName;

    function toEnglishDigits(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/[\u0660-\u0669]/g, d => String.fromCharCode(d.charCodeAt(0) - 1632 + 48))
        .replace(/[\u06F0-\u06F9]/g, d => String.fromCharCode(d.charCodeAt(0) - 1776 + 48));
    }

    function escapeHtml(str) {
      return toEnglishDigits(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
    }

    function formatMobile(val) {
      if (val === null || val === undefined) return '—';
      const eng = toEnglishDigits(String(val)).trim();
      if (!eng || eng === '—' || eng === '-') return '—';
      if (/^5\d{8}$/.test(eng)) return '0' + eng;
      return eng;
    }

    function askConfirm(title, msg) {
      return new Promise((resolve) => {
        document.getElementById('mc-title').textContent = title;
        document.getElementById('mc-msg').textContent = msg;
        openModalEl('modal-confirm');
        const close = (val) => { closeModalEl('modal-confirm'); resolve(val); };
        document.getElementById('mc-ok').onclick = () => close(true);
        document.getElementById('mc-cancel').onclick = () => close(false);
      });
    }

