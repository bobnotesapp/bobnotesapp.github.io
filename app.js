(function () {
  'use strict';

  var CFG = window.BOBNOTES_CONFIG || {};
  var API_URL = String(CFG.API_URL || '').trim();
  var HUB_PIN = String(CFG.HUB_PIN || '').trim();
  var APP = document.getElementById('app');

  var state = {
    isDemo: false,
    demoKey: 'multiday',
    isOffline: false,
    cachedAt: null,
    mode: 'loading', // 'loading' | 'error' | 'hub' | 'show'
    view: 'home',    // 'home' | 'agendaDetail' | 'shifts' | 'shiftDetail' | 'equipmentTab'
    selectedAgendaId: null,
    selectedShiftId: null,
    // Airy Master Tour Day Tabs & Filters
    agendaDay: null,     // 'all' | dayKey | phaseName
    agendaRoom: 'All',
    agendaPhase: 'All',
    shiftsDay: null,     // 'all' | dayKey | activityType
    shiftFilter: 'All',  // crew member name
    shiftActivity: 'All',
    hidePast: true,
    collapsed: { general: true, session: false, notes: false, equip: false },
    settings: {},
    show: null,
    shows: [],
    hubUnlocked: !HUB_PIN,
    modal: null,         // { title, links }
    alertsModal: null,   // { dayLabel, items }
    filterModal: null,   // 'agenda' | 'shifts' | null
    installModal: false,
    appInstalled: false,
    drawerOpen: false,
    showsLoading: false,
    selectedToolId: null,
    scrollHome: 0,
    scrollShifts: 0,
    toastTimer: null
  };

  var lastDayAlertsPayload = null;
  var deferredInstallPrompt = null;

  var ICONS = {
    shifts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    diagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M10 6.5h4M6.5 10v7.5H14"/></svg>',
    ros: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    content: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="m10 9 5 2-5 2V9Z"/><path d="M8 21h8"/></svg>',
    pullList: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>',
    filter: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/></svg>',
    alert: '<svg class="alert-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/></svg>',
    notepad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4M12 2v4M16 2v4"/><rect x="4" y="4" width="16" height="18" rx="2"/><path d="M8 11h8M8 15h8M8 19h5"/></svg>',
    pinMini: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    calMini: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
    shows: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/></svg>',
    install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    shareIos: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>'
  };

  function isAppInstalled() {
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    return !!(standalone || state.appInstalled);
  }

  function isIosDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function init() {
    registerServiceWorker();
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (state.drawerOpen) render();
    });
    window.addEventListener('appinstalled', function () {
      deferredInstallPrompt = null;
      state.appInstalled = true;
      state.installModal = false;
      showToast('BobNotes saved to your home screen!');
      render();
    });
    var savedGen = safeSessionGet('bn_col_general');
    state.collapsed.general = savedGen !== '0';
    state.collapsed.session = safeSessionGet('bn_col_session') === '1';
    state.collapsed.notes = safeSessionGet('bn_nc') === '1';
    state.collapsed.equip = safeSessionGet('bn_col_equip') === '1';

    var params = new URLSearchParams(window.location.search);
    var isHub = params.get('hub') === '1';
    var showId = (params.get('id') || params.get('s') || '').trim();
    var demoParam = params.get('demo');

    var useDemo = !API_URL || demoParam === '1' || demoParam === 'multiday' || demoParam === 'singleday';
    state.isDemo = useDemo;
    state.demoKey = demoParam === 'singleday' ? 'singleday' : 'multiday';

    if (useDemo) {
      loadDemo(isHub, showId);
      return;
    }

    if (isHub) {
      loadLiveHub();
    } else if (!showId) {
      loadFirstActiveShow();
    } else {
      loadLiveShow(showId);
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  function loadDemo(isHub, showId) {
    var demo = window.BOBNOTES_DEMO;
    state.settings = cloneObj(demo.settings);
    state.shows = cloneObj(demo.showsList);
    state.isOffline = false;
    state.cachedAt = null;

    if (isHub) {
      state.mode = 'hub';
      state.view = 'home';
      render();
      return;
    }

    var target = null;
    if (showId && demo.showsById[showId]) {
      target = demo.showsById[showId];
      state.demoKey = target.sheetId === 'demo-one-day-gala' ? 'singleday' : 'multiday';
    } else if (state.demoKey === 'singleday') {
      target = demo.showsById['demo-one-day-gala'];
    } else {
      target = demo.showsById['demo-desmond-nye'];
    }

    state.show = cloneObj(target);
    var savedChecks = readLocalJson('bobnotes_demo_checks_' + state.show.sheetId);
    if (savedChecks) state.show.checks = savedChecks;
    initShowState();
    state.mode = 'show';
    state.view = 'home';
    render();
  }

  function loadLiveHub() {
    state.mode = 'loading';
    render();

    var cached = readLocalJson('bobnotes_hub_cache');
    if (cached && cached.shows) {
      state.settings = cached.settings || {};
      state.shows = cached.shows;
      state.cachedAt = cached.cachedAt || null;
      state.mode = 'hub';
      render();
    }

    fetchJson(API_URL + '?action=list')
      .then(function (data) {
        if (!data || !data.ok) {
          throw new Error((data && data.error) || 'Could not load active shows.');
        }
        state.settings = data.settings || {};
        state.shows = data.shows || [];
        state.isOffline = false;
        state.cachedAt = data.updatedAt || new Date().toISOString();
        writeLocalJson('bobnotes_hub_cache', {
          settings: state.settings,
          shows: state.shows,
          cachedAt: state.cachedAt
        });
        state.mode = 'hub';
        render();
      })
      .catch(function (err) {
        if (cached && cached.shows) {
          state.isOffline = true;
          render();
        } else {
          state.mode = 'error';
          state.errorMsg = err.message || 'Unable to connect to BobNotes API.';
          render();
        }
      });
  }

  function loadFirstActiveShow() {
    state.mode = 'loading';
    render();

    var cached = readLocalJson('bobnotes_hub_cache');
    if (cached && cached.shows && cached.shows.length > 0) {
      state.shows = cached.shows;
      loadLiveShow(cached.shows[0].sheetId);
      return;
    }

    fetchJson(API_URL + '?action=list')
      .then(function (data) {
        if (!data || !data.ok) {
          throw new Error((data && data.error) || 'Could not load active shows.');
        }
        state.settings = data.settings || {};
        state.shows = data.shows || [];
        writeLocalJson('bobnotes_hub_cache', {
          settings: state.settings,
          shows: state.shows,
          cachedAt: data.updatedAt || new Date().toISOString()
        });
        if (state.shows.length === 0) {
          state.mode = 'error';
          state.errorMsg = 'No active shows found. Check Job Notes Active in your Master Shows Database.';
          render();
          return;
        }
        loadLiveShow(state.shows[0].sheetId);
      })
      .catch(function (err) {
        state.mode = 'error';
        state.errorMsg = err.message || 'Unable to connect to BobNotes API.';
        render();
      });
  }

  function refreshActiveShowsList() {
    if (state.isDemo || state.showsLoading || !API_URL) return;
    state.showsLoading = true;
    fetchJson(API_URL + '?action=list')
      .then(function (data) {
        state.showsLoading = false;
        if (data && data.ok && data.shows) {
          state.shows = data.shows;
          writeLocalJson('bobnotes_hub_cache', {
            settings: data.settings || state.settings || {},
            shows: state.shows,
            cachedAt: data.updatedAt || new Date().toISOString()
          });
          if (state.drawerOpen) render();
        }
      })
      .catch(function () {
        state.showsLoading = false;
      });
  }

  function loadLiveShow(showId) {
    state.mode = 'loading';
    render();

    var cachedHub = readLocalJson('bobnotes_hub_cache');
    if (cachedHub && cachedHub.shows && (!state.shows || state.shows.length === 0)) {
      state.shows = cachedHub.shows;
    }

    var cacheKey = 'bobnotes_show_' + showId;
    var cached = readLocalJson(cacheKey);
    if (cached && cached.show) {
      state.settings = cached.settings || {};
      state.show = cached.show;
      state.cachedAt = cached.cachedAt || null;
      initShowState();
      state.mode = 'show';
      state.view = 'home';
      render();
    }

    fetchJson(API_URL + '?action=show&id=' + encodeURIComponent(showId))
      .then(function (data) {
        if (!data || !data.ok) {
          throw new Error((data && data.error) || 'Show not found or not active.');
        }
        state.settings = data.settings || {};
        state.show = data.show;
        if (data.shows && data.shows.length > 0) {
          state.shows = data.shows;
          writeLocalJson('bobnotes_hub_cache', {
            settings: state.settings,
            shows: state.shows,
            cachedAt: data.updatedAt || new Date().toISOString()
          });
        } else if (!state.shows || state.shows.length === 0) {
          refreshActiveShowsList();
        }
        state.isOffline = false;
        state.cachedAt = data.updatedAt || new Date().toISOString();
        writeLocalJson(cacheKey, {
          settings: state.settings,
          show: state.show,
          cachedAt: state.cachedAt
        });
        initShowState();
        state.mode = 'show';
        render();
      })
      .catch(function (err) {
        if (cached && cached.show) {
          state.isOffline = true;
          render();
        } else {
          state.mode = 'error';
          state.errorMsg = err.message || 'Unable to load this show.';
          render();
        }
      });
  }

  function initShowState() {
    if (!state.show) return;
    var sid = state.show.sheetId;
    var savedHidePast = safeSessionGet('bn_hp_' + sid);
    state.hidePast = savedHidePast !== '0';

    // Reset per-show filters cleanly when switching shows
    var agendaDays = buildDayDescriptors(state.show.agenda || []);
    var laborDays = buildDayDescriptors(state.show.labor || []);

    var savedAD = safeSessionGet('bn_ad_' + sid);
    if (savedAD && (savedAD === 'all' || dayExists(agendaDays, savedAD) || agendaDays.length < 2)) {
      state.agendaDay = savedAD;
    } else {
      state.agendaDay = pickDefaultDay(agendaDays);
    }

    var savedSD = safeSessionGet('bn_sd_' + sid);
    if (savedSD && (savedSD === 'all' || dayExists(laborDays, savedSD) || laborDays.length < 2)) {
      state.shiftsDay = savedSD;
    } else {
      state.shiftsDay = pickDefaultDay(laborDays);
    }

    state.agendaRoom = safeSessionGet('bn_ar_' + sid) || 'All';
    state.agendaPhase = safeSessionGet('bn_ap_' + sid) || 'All';
    state.shiftFilter = safeSessionGet('bn_sn_' + sid) || 'All';
    state.shiftActivity = safeSessionGet('bn_sa_' + sid) || 'All';
  }

  function settingOn(key, fallback) {
    var s = state.settings && state.settings[key];
    if (!s) return fallback;
    return !!s.enabled;
  }

  function settingVal(key, fallback) {
    var s = state.settings && state.settings[key];
    if (!s || !s.value) return fallback;
    return s.value;
  }

  /* ---------- Day Descriptor & Auto-Jump to Today ---------- */

  function getTodayIso() {
    var now = new Date();
    return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  }

  function buildDayDescriptors(items) {
    var map = {};
    var order = [];
    for (var i = 0; i < (items || []).length; i++) {
      var it = items[i];
      var iso = it.isoDate || guessIsoFromText(it.date);
      var label = String(it.date || '').trim() || 'Schedule';
      var key = iso || label.toLowerCase();
      if (!map[key]) {
        var parsed = parseDayParts(iso, label);
        map[key] = {
          key: key,
          isoDate: iso,
          label: label,
          dow: parsed.dow,
          dom: parsed.dom,
          items: []
        };
        order.push(map[key]);
      }
      map[key].items.push(it);
    }
    // Sort days chronologically if isoDate is available
    order.sort(function (a, b) {
      if (a.isoDate && b.isoDate && a.isoDate !== b.isoDate) {
        return a.isoDate < b.isoDate ? -1 : 1;
      }
      return 0;
    });
    return order;
  }

  function parseDayParts(iso, label) {
    var dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    if (iso) {
      var parts = iso.split('-');
      if (parts.length === 3) {
        var dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        if (!isNaN(dt.getTime())) {
          return { dow: dows[dt.getDay()], dom: String(dt.getDate()) };
        }
      }
    }
    var m = String(label || '').match(/([A-Za-z]{3})[a-z]*,?\s+[A-Za-z]+\s+(\d{1,2})/);
    if (m) return { dow: m[1], dom: m[2] };
    return { dow: 'Day', dom: '•' };
  }

  function dayExists(days, key) {
    for (var i = 0; i < days.length; i++) {
      if (days[i].key === key) return true;
    }
    return false;
  }

  function pickDefaultDay(days) {
    if (!days || days.length < 2) return 'all';
    var todayIso = getTodayIso();
    // 1. Exact match for today
    for (var i = 0; i < days.length; i++) {
      if (days[i].isoDate === todayIso) return days[i].key;
    }
    // 2. First upcoming day
    for (var j = 0; j < days.length; j++) {
      if (days[j].isoDate && days[j].isoDate > todayIso) return days[j].key;
    }
    // 3. Show already wrapped -> show all
    return 'all';
  }

  function computeDaySpan(items) {
    var minS = null;
    var maxE = null;
    var minLabel = '';
    var maxLabel = '';
    for (var i = 0; i < items.length; i++) {
      var sMin = parseTimeMinutes(items[i].startTime);
      var eMin = parseTimeMinutes(items[i].endTime);
      if (sMin !== null && (minS === null || sMin < minS)) {
        minS = sMin;
        minLabel = items[i].startTime;
      }
      if (eMin !== null) {
        var adjE = (sMin !== null && eMin < sMin) ? eMin + 1440 : eMin;
        if (maxE === null || adjE > maxE) {
          maxE = adjE;
          maxLabel = items[i].endTime;
        }
      } else if (sMin !== null && (maxE === null || sMin > maxE)) {
        maxE = sMin;
        maxLabel = items[i].startTime;
      }
    }
    if (minLabel && maxLabel && minLabel !== maxLabel) {
      return minLabel + ' – ' + maxLabel;
    }
    return minLabel || maxLabel || '';
  }

  function sortItemsChrono(items) {
    return items.slice().map(function (it, idx) {
      return { it: it, idx: idx };
    }).sort(function (a, b) {
      var as = parseTimeMinutes(a.it.startTime);
      var bs = parseTimeMinutes(b.it.startTime);
      var aTbd = String(a.it.startTime || '').trim().toLowerCase() === 'tbd';
      var bTbd = String(b.it.startTime || '').trim().toLowerCase() === 'tbd';
      var av = as === null ? (aTbd ? 9999 : -1) : as;
      var bv = bs === null ? (bTbd ? 9999 : -1) : bs;
      if (av !== bv) return av - bv;
      var ae = parseTimeMinutes(a.it.endTime);
      var be = parseTimeMinutes(b.it.endTime);
      var aev = ae === null ? av : (ae < av ? ae + 1440 : ae);
      var bev = be === null ? bv : (be < bv ? be + 1440 : be);
      if (aev !== bev) return aev - bev;
      return a.idx - b.idx;
    }).map(function (x) { return x.it; });
  }

  function groupByTimeWindow(items) {
    var sorted = sortItemsChrono(items);
    var groups = [];
    for (var i = 0; i < sorted.length; i++) {
      var it = sorted[i];
      var s = String(it.startTime || '').trim();
      var e = String(it.endTime || '').trim();
      var key = s + '__' + e;
      var last = groups[groups.length - 1];
      if (last && last.key === key) {
        last.items.push(it);
      } else {
        groups.push({ key: key, start: s, end: e, items: [it] });
      }
    }
    return groups;
  }

  /* ---------- Render Router ---------- */

  function render() {
    var html = '';

    if (state.isDemo) {
      html += renderDemoBar();
    }

    if (state.isOffline) {
      html += '<div class="status-pill"><span class="status-dot"></span>Offline — showing cached notes' +
        (state.cachedAt ? ' (' + escapeHtml(formatShortTime(state.cachedAt)) + ')' : '') + '</div>';
    }

    if (state.view === 'tools' && window.BOBNOTES_TOOLS) {
      html += window.BOBNOTES_TOOLS.renderMenu();
    } else if (state.view === 'toolDetail' && window.BOBNOTES_TOOLS) {
      html += window.BOBNOTES_TOOLS.renderTool(state.selectedToolId);
    } else if (state.mode === 'loading') {
      html += '<div class="state-card"><div class="spinner"></div><p class="state-title">Loading BobNotes…</p><p class="state-text">Fetching the latest schedule from Google Sheets.</p></div>';
    } else if (state.mode === 'error') {
      html += '<div class="state-card"><p class="state-title">Show Unavailable</p><p class="state-text">' + escapeHtml(state.errorMsg || 'This link may be inactive or missing.') + '</p></div>';
    } else if (state.mode === 'hub') {
      html += renderHub();
    } else if (state.mode === 'show') {
      if (state.view === 'home') html += renderHome();
      else if (state.view === 'agendaDetail') html += renderAgendaDetail();
      else if (state.view === 'shifts') html += renderShifts();
      else if (state.view === 'shiftDetail') html += renderShiftDetail();
      else if (state.view === 'equipmentTab') html += renderEquipmentTab();
    }

    if (state.modal) {
      html += renderModal();
    }
    if (state.alertsModal) {
      html += renderAlertsModal();
    }
    if (state.filterModal) {
      html += renderFilterSheet();
    }
    if (state.installModal) {
      html += renderInstallModal();
    }
    if (state.drawerOpen) {
      html += renderDrawer();
    }

    APP.innerHTML = html;
    bindEvents();

    if (state.view === 'toolDetail' && window.BOBNOTES_TOOLS) {
      window.BOBNOTES_TOOLS.mountTool(state.selectedToolId, APP);
    }

    if (state.mode === 'show' && state.view === 'home' && state.show && settingOn('show_hero_image', true)) {
      var m = state.show.meta || {};
      var liveFg = safeImageSrc(m.headerFgData) || safeUrl(m.headerFg);
      if (liveFg && !fgAnalysisCache[liveFg]) {
        analyzeFgImage(liveFg, function (info) {
          applyFgAnalysisToDom(info);
        });
      }
    }
  }

  function renderDemoBar() {
    var isMulti = state.mode === 'show' && state.demoKey === 'multiday';
    var isSingle = state.mode === 'show' && state.demoKey === 'singleday';
    var isHub = state.mode === 'hub';
    return '<div class="demo-bar">' +
      '<span class="demo-bar-label">Preview Mode</span>' +
      '<div class="demo-bar-actions">' +
        '<button class="demo-chip' + (isMulti ? ' active' : '') + '" data-action="demo-multi">Multi-Day</button>' +
        '<button class="demo-chip' + (isSingle ? ' active' : '') + '" data-action="demo-single">Single-Day</button>' +
        '<button class="demo-chip' + (isHub ? ' active' : '') + '" data-action="demo-hub">PM Hub</button>' +
      '</div>' +
    '</div>';
  }

  function renderHub() {
    var html = '<div class="detail-header">' +
      '<p class="detail-kicker">Private PM Hub</p>' +
      '<h1 class="detail-title">' + escapeHtml(CFG.APP_NAME || 'BobNotes') + '</h1>' +
      '<p class="detail-sub">Active shows from Master Shows Database</p>' +
    '</div>';

    if (!state.hubUnlocked) {
      html += '<div class="detail-card" style="padding:18px 16px;">' +
        '<p class="content-card-title">Enter PM PIN</p>' +
        '<input type="password" inputmode="numeric" id="hubPinInput" class="pin-input" placeholder="PIN" />' +
        '<button class="primary-link-btn" data-action="unlock-hub">Unlock Hub</button>' +
      '</div>';
      return html;
    }

    if (!state.shows || state.shows.length === 0) {
      html += '<div class="state-card"><p class="state-title">No Active Shows</p><p class="state-text">Check <strong>Job Notes Active</strong> in your Master Shows Database to publish a show here.</p></div>';
      return html;
    }

    for (var i = 0; i < state.shows.length; i++) {
      var s = state.shows[i];
      var subParts = [];
      if (s.venue) subParts.push(s.venue);
      if (s.dates) subParts.push(s.dates);
      html += '<div class="hub-show-card">' +
        '<p class="hub-show-name">' + escapeHtml(s.name || 'Untitled Show') + '</p>' +
        '<p class="hub-show-meta">' + escapeHtml(subParts.join(' · ') || 'Active show') + '</p>' +
        '<div class="hub-actions">' +
          '<button class="primary-link-btn" style="margin:0" data-action="open-hub-show" data-sheet-id="' + escapeAttr(s.sheetId) + '">Open Show</button>' +
          '<button class="secondary-btn" data-action="copy-crew-link" data-sheet-id="' + escapeAttr(s.sheetId) + '">Copy Link</button>' +
        '</div>' +
      '</div>';
    }

    html += '<p class="footer-note">Crew links open directly into a single show with no All Shows button.</p>';
    return html;
  }

  /* ---------- Screen 1: Show Home (Airy Master Tour) ---------- */

  function renderHome() {
    var show = state.show;
    var meta = show.meta || {};
    var links = show.links || {};
    var html = '';

    // Hero Card — Automated Option 2A-2 Flowing Curtain Header
    // Matches brand palette + detects alpha channel automatically from Header FG
    var showHero = settingOn('show_hero_image', true);
    var bgUrl = showHero ? safeUrl(meta.headerBg || meta.heroImage) : '';
    var fgSrc = showHero ? (safeImageSrc(meta.headerFgData) || safeUrl(meta.headerFg)) : '';
    var fgInfo = (fgSrc && fgAnalysisCache[fgSrc]) ? fgAnalysisCache[fgSrc] : { palette: 'spectrum', fgStyle: 'framed' };
    var paletteCls = 'hero-palette-' + (fgInfo.palette || 'spectrum');
    var fgSlotCls = fgSlotClassForStyle(fgInfo.fgStyle || 'framed');

    var titleText = meta.group || show.title || 'Show Notes';
    var subParts = [];
    if (meta.locationName) subParts.push(meta.locationName);
    if (meta.dateRangeShort) subParts.push(meta.dateRangeShort);
    var metaItems = [];
    if (meta.locationName) {
      metaItems.push('<span class="hero-meta-item">' + ICONS.pinMini + '<span>' + escapeHtml(meta.locationName) + '</span></span>');
    }
    if (meta.dateRangeShort) {
      metaItems.push('<span class="hero-meta-item">' + ICONS.calMini + '<span>' + escapeHtml(meta.dateRangeShort) + '</span></span>');
    }
    var heroInner = '<h1 class="hero-title">' + escapeHtml(titleText) + '</h1>' +
      (subParts.length ? '<p class="hero-sub">' + escapeHtml(subParts.join(' · ')) + '</p>' : '');
    var heroTourInner = '<h1 class="hero-title">' + escapeHtml(titleText) + '</h1>' +
      (metaItems.length ? '<div class="hero-meta-row' + (metaItems.length === 1 ? ' single' : '') + '">' + metaItems.join('') + '</div>' : '');

    var menuBtn = '<button type="button" class="hero-menu-btn" data-action="open-drawer" aria-label="Switch active show">' + ICONS.menu + '</button>';

    if (bgUrl) {
      var fgBlock = fgSrc
        ? '<div class="hero-fg-stage"><div class="hero-fg-slot ' + fgSlotCls + '" id="heroFgSlot">' +
            '<img class="hero-fg-logo" src="' + escapeAttr(fgSrc) + '" alt="' + escapeAttr(titleText) + '" loading="eager" />' +
          '</div></div>'
        : '';
      html += '<div class="hero-card has-image' + (fgSrc ? ' has-fg' : ' bg-only') + ' ' + paletteCls + '" id="heroCard">' +
        menuBtn +
        '<img class="hero-img" src="' + escapeAttr(bgUrl) + '" alt="' + (fgSrc ? '' : escapeAttr(titleText)) + '" ' + (fgSrc ? 'aria-hidden="true" ' : '') + 'loading="eager" />' +
        '<div class="hero-photo-wash" aria-hidden="true"></div>' +
        '<div class="hero-shadow-glaze" aria-hidden="true"></div>' +
        '<div class="hero-bokeh-group layer-far" aria-hidden="true">' +
          '<img class="hero-bokeh-mask" src="./assets/bokeh-far.jpg" alt="" />' +
          '<img class="hero-bokeh-tint" src="' + escapeAttr(bgUrl) + '" alt="" />' +
        '</div>' +
        '<div class="hero-bokeh-group layer-near" aria-hidden="true">' +
          '<img class="hero-bokeh-mask" src="./assets/bokeh-near.jpg" alt="" />' +
          '<img class="hero-bokeh-tint" src="' + escapeAttr(bgUrl) + '" alt="" />' +
        '</div>' +
        '<div class="hero-leak-main" aria-hidden="true"></div>' +
        '<div class="hero-leak-core" aria-hidden="true"></div>' +
        '<div class="hero-shine-glint" aria-hidden="true"></div>' +
        '<div class="hero-scrim" aria-hidden="true"></div>' +
        fgBlock +
        '<div class="hero-overlay">' + heroTourInner + '</div>' +
      '</div>';
    } else if (fgSrc) {
      html += '<div class="hero-card has-fg ' + paletteCls + '" id="heroCard">' +
        menuBtn +
        '<div class="hero-fg-slot ' + fgSlotCls + '" id="heroFgSlot">' +
          '<img class="hero-fg-logo" src="' + escapeAttr(fgSrc) + '" alt="' + escapeAttr(titleText) + '" loading="eager" />' +
        '</div>' +
        (subParts.length ? '<p class="hero-fg-sub">' + escapeHtml(subParts.join(' · ')) + '</p>' : '') +
      '</div>';
    } else {
      html += '<div class="hero-card">' +
        menuBtn +
        '<p class="hero-kicker">Crew Job Notes</p>' +
        heroInner +
      '</div>';
    }

    // Site Quick Info
    if (settingOn('show_site_quick_info', true) && meta.siteQuickInfo) {
      html += '<div class="quick-info-strip">' + escapeHtml(meta.siteQuickInfo) + '</div>';
    }

    // Fixed 2x3 Quick-Action Grid (Shifts | Map | Diagram / ROS | Content | Pull List)
    var showLabor = settingOn('show_labor_tab', true) && show.labor && show.labor.length > 0;
    var showDrive = settingOn('show_drive_links', true);

    var mapHref = '';
    if (meta.addressUrl && safeUrl(meta.addressUrl)) {
      mapHref = meta.addressUrl;
    } else if (meta.address) {
      if (/^https?:\/\//i.test(meta.address)) mapHref = meta.address;
      else mapHref = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(meta.address);
    }

    var diagLinks = showDrive ? (links.diagram || []) : [];
    var rosLinks = showDrive ? (links.ros || []) : [];
    var contentLinks = showDrive ? (links.content || []) : [];
    var pullLinks = showDrive ? (links.pullList || []) : [];

    html += '<div class="action-grid">';
    html += '<button class="action-btn' + (showLabor ? '' : ' disabled') + '" data-action="go-shifts">' + ICONS.shifts + '<span>Shifts</span></button>';
    html += renderExternalAction('Map', ICONS.map, mapHref);
    html += renderLinkAction('Diagram', ICONS.diagram, diagLinks, 'diagram');
    html += renderLinkAction('ROS', ICONS.ros, rosLinks, 'ros');
    html += renderLinkAction('Content', ICONS.content, contentLinks, 'content');
    html += renderLinkAction('Pull List', ICONS.pullList, pullLinks, 'pullList');
    html += '</div>';

    // Prepare agenda days & visible rows first so alerts under the 2x3 buttons match what is displayed
    var showAlerts = settingOn('show_alert_banner', true);
    var allAgenda = show.agenda || [];
    var days = buildDayDescriptors(allAgenda);
    var isMultiDay = days.length >= 2;
    var activeFilterCount = (state.agendaRoom !== 'All' ? 1 : 0) + (state.agendaPhase !== 'All' ? 1 : 0);

    var visibleDays = isMultiDay
      ? (state.agendaDay === 'all' ? days : days.filter(function (d) { return d.key === state.agendaDay; }))
      : days;

    var preparedDays = [];
    var displayedAlerts = [];
    var alertSeen = {};
    var hiddenByPastTotal = 0;

    for (var di = 0; di < visibleDays.length; di++) {
      var day = visibleDays[di];
      var dayBase = day.items.slice();
      if (!isMultiDay && state.agendaDay && state.agendaDay !== 'all') {
        dayBase = dayBase.filter(function (r) { return (r.section || 'Other') === state.agendaDay; });
      }
      if (state.agendaRoom !== 'All') {
        dayBase = dayBase.filter(function (r) { return (r.room || '').trim() === state.agendaRoom; });
      }
      if (state.agendaPhase !== 'All') {
        dayBase = dayBase.filter(function (r) { return (r.section || '').trim() === state.agendaPhase; });
      }
      var dayVisible = state.hidePast
        ? dayBase.filter(function (r) { return !isItemPast(r); })
        : dayBase;
      hiddenByPastTotal += (dayBase.length - dayVisible.length);

      if (dayBase.length === 0) continue;

      preparedDays.push({
        day: day,
        dayBase: dayBase,
        dayVisible: dayVisible
      });

      if (showAlerts && !(isMultiDay && state.agendaDay === 'all')) {
        for (var ai = 0; ai < dayVisible.length; ai++) {
          var aRow = dayVisible[ai];
          var aText = String(aRow.alert || '').trim();
          if (!aText) continue;
          var roomKey = String(aRow.room || '').trim().toLowerCase();
          var dedupeKey = roomKey + '||' + aText;
          if (!alertSeen[dedupeKey]) {
            alertSeen[dedupeKey] = true;
            displayedAlerts.push({ row: aRow, text: aText });
          }
        }
      }
    }

    // Alerts directly underneath the 2x3 buttons for the currently displayed day only
    // (hidden when "View All" is selected on a multi-day show; 2+ alerts collapse into "+N more" popup)
    lastDayAlertsPayload = null;
    if (showAlerts && !(isMultiDay && state.agendaDay === 'all') && displayedAlerts.length > 0) {
      var alertItems = [];
      for (var dai = 0; dai < displayedAlerts.length; dai++) {
        var alertItem = displayedAlerts[dai];
        var ar = alertItem.row;
        var srcParts = [];
        if (ar.room) srcParts.push(ar.room);
        if (ar.type || ar.section) srcParts.push(ar.type || ar.section);
        alertItems.push({
          rowId: ar.id,
          source: srcParts.join(' · ') || ar.task || '',
          text: alertItem.text
        });
      }
      var activeDayLabel = (preparedDays.length === 1 && preparedDays[0].day && preparedDays[0].day.label)
        ? preparedDays[0].day.label
        : 'Today';
      lastDayAlertsPayload = { dayLabel: activeDayLabel, items: alertItems };

      if (alertItems.length === 1) {
        var one = alertItems[0];
        html += '<div class="day-alerts-stack">' +
          '<button type="button" class="alert-banner alert-banner-btn alert-banner-single" data-action="open-agenda" data-id="' + escapeAttr(one.rowId) + '">' +
            '<div class="alert-head-row">' +
              '<span class="alert-badge-group">' +
                ICONS.alert +
                '<span class="alert-kicker">Daily Alert</span>' +
                (one.source ? '<span class="alert-kicker-sep">·</span><span class="alert-room-tag">' + escapeHtml(one.source) + '</span>' : '') +
              '</span>' +
              '<span class="chevron" style="font-size:16px;color:var(--accent)">›</span>' +
            '</div>' +
            '<div class="alert-banner-body">' + escapeHtml(one.text) + '</div>' +
          '</button>' +
        '</div>';
      } else {
        var first = alertItems[0];
        html += '<div class="day-alerts-stack">' +
          '<button type="button" class="alert-banner alert-banner-btn alert-banner-summary" data-action="open-alerts-modal">' +
            '<div class="alert-head-row">' +
              '<span class="alert-badge-group">' +
                ICONS.alert +
                '<span class="alert-kicker">' + alertItems.length + ' Daily Alerts</span>' +
              '</span>' +
              '<span class="alert-more-pill">+' + (alertItems.length - 1) + ' more ›</span>' +
            '</div>' +
            '<div class="alert-preview-line">' +
              (first.source ? '<strong>' + escapeHtml(first.source) + ':</strong> ' : '') +
              escapeHtml(first.text) +
            '</div>' +
          '</button>' +
        '</div>';
      }
    }

    // Disclaimer Banner (controlled by Job Notes Settings sheet)
    if (settingOn('show_disclaimer_banner', false)) {
      var disc = settingVal('show_disclaimer_banner', 'Schedule & gear subject to change — confirm updates with PM on site.');
      if (disc) html += '<div class="disclaimer-banner">' + escapeHtml(disc) + '</div>';
    }

    // Show-wide General Notes (warm dark notepad card, collapsed to a 2-line preview by default)
    if (meta.generalNotes) {
      var genCol = state.collapsed.general;
      var genSnippet = buildNotesSnippet(meta.generalNotes);
      html += '<div class="content-card general-notes-card' + (genCol ? ' is-collapsed' : '') + '">' +
        '<button type="button" class="notepad-head" aria-expanded="' + (genCol ? 'false' : 'true') + '" data-action="toggle-card" data-card="general">' +
          '<span class="notepad-title-group">' + ICONS.notepad + '<span class="content-card-title">General Notes</span></span>' +
          '<span class="collapse-hint">' + (genCol ? 'Read notes ▾' : 'Hide ▴') + '</span>' +
        '</button>' +
        (genSnippet ? '<div class="notepad-preview" data-action="toggle-card" data-card="general">' + escapeHtml(genSnippet) + '</div>' : '') +
        '<div class="collapse-body">' +
          '<div class="rich-text">' + formatRichLines(meta.generalNotes) + '</div>' +
          (String(meta.generalNotes).length > 240
            ? '<button type="button" class="collapse-footer-btn" data-action="toggle-card" data-card="general">Collapse general notes ▴</button>'
            : '') +
        '</div></div>';
    }

    // Section Header + Filter Pill Trigger
    html += '<div class="section-header-row">' +
      '<h2 class="section-title">Event Agenda</h2>' +
      '<button type="button" class="filter-trigger' + (activeFilterCount ? ' has-active' : '') + '" data-action="open-filter" data-target="agenda">' +
        ICONS.filter + '<span>Filter' + (activeFilterCount ? ' (' + activeFilterCount + ')' : '') + '</span>' +
      '</button>' +
    '</div>';

    if (allAgenda.length === 0) {
      html += '<div class="list-card"><div class="empty-note">No agenda rows yet.</div></div>';
      html += '<p class="footer-note">Powered by BobNotes</p>';
      return html;
    }

    // Day Tabs (multi-day) OR Phase Pills (single-day)
    if (isMultiDay) {
      html += renderCalStrip(days, state.agendaDay, 'set-agenda-day');
    } else {
      var singlePhases = uniqueFieldValues(allAgenda, 'section');
      if (singlePhases.length >= 2) {
        html += renderStripPills(['all'].concat(singlePhases), state.agendaDay, 'set-agenda-day');
      }
    }

    // Removable Active Filter Chips (only when Room or Phase is filtered)
    var chips = [];
    if (state.agendaRoom !== 'All') {
      chips.push('<button type="button" class="active-chip" data-action="clear-filter" data-field="agendaRoom">' + escapeHtml(state.agendaRoom) + ' ×</button>');
    }
    if (state.agendaPhase !== 'All') {
      chips.push('<button type="button" class="active-chip" data-action="clear-filter" data-field="agendaPhase">' + escapeHtml(state.agendaPhase) + ' ×</button>');
    }
    if (chips.length) {
      html += '<div class="active-chips">' + chips.join('') + '</div>';
    }

    var highlightNow = settingOn('highlight_happening_now', true);
    var renderedAnyDayContent = false;

    for (var pi = 0; pi < preparedDays.length; pi++) {
      var pd = preparedDays[pi];
      var day = pd.day;
      var dayBase = pd.dayBase;
      var dayVisible = pd.dayVisible;

      var span = computeDaySpan(dayVisible.length > 0 ? dayVisible : dayBase);
      html += '<div class="group-block">';
      html += '<div class="day-header-row"><h3 class="group-heading">' + escapeHtml(day.label) + '</h3>' +
        (span ? '<span class="day-span">' + escapeHtml(span) + '</span>' : '') + '</div>';

      if (dayVisible.length === 0) {
        html += '<div class="list-card"><div class="empty-note">All ' + dayBase.length + ' item' + (dayBase.length === 1 ? '' : 's') + ' on this day have passed.<br>' +
          '<button type="button" class="empty-action-btn" data-action="toggle-hide-past">Show past items</button></div></div>';
        renderedAnyDayContent = true;
      } else {
        var groups = groupByTimeWindow(dayVisible);
        html += '<div class="airy-card">';
        for (var gi = 0; gi < groups.length; gi++) {
          var g = groups[gi];
          var isGroup = g.items.length > 1;
          var anyNow = false;
          for (var ni = 0; ni < g.items.length; ni++) {
            if (highlightNow && isRowHappeningNow(g.items[ni])) anyNow = true;
          }
          html += '<div class="airy-block">' +
            '<div class="airy-time-col">' +
              '<div class="airy-start' + (anyNow ? ' is-now' : '') + '">' + escapeHtml(g.start || 'All Day') + '</div>' +
              (g.end ? '<div class="airy-end">' + escapeHtml(g.end) + '</div>' : '') +
            '</div>' +
            '<div class="airy-rows-col' + (isGroup ? ' is-group' : '') + (anyNow ? ' is-now' : '') + '">';

          for (var ri = 0; ri < g.items.length; ri++) {
            var row = g.items[ri];
            var isNow = highlightNow && isRowHappeningNow(row);
            var hasRowAlert = showAlerts && !!String(row.alert || '').trim();
            var rowTitle = row.room || row.task || 'Details';
            var subPartsRow = [];
            if (row.type || row.section) {
              subPartsRow.push('<span class="airy-tag">' + escapeHtml(row.type || row.section) + '</span>');
            }
            if (row.room && row.task) {
              subPartsRow.push('<span class="airy-task">' + escapeHtml(row.task) + '</span>');
            }
            html += '<button type="button" class="airy-row' + (hasRowAlert ? ' has-alert' : '') + (isNow ? ' is-now' : '') + '" data-action="open-agenda" data-id="' + escapeAttr(row.id) + '">' +
              '<div class="airy-row-main">' +
                '<div class="airy-title-line">' +
                  '<span class="airy-title">' + escapeHtml(rowTitle) + '</span>' +
                  (isNow ? '<span class="now-pill">NOW</span>' : '') +
                '</div>' +
                (subPartsRow.length ? '<div class="airy-sub">' + subPartsRow.join('') + '</div>' : '') +
              '</div>' +
              '<span class="airy-right">' +
                (hasRowAlert ? '<span class="alert-tri-badge" title="Has alert" aria-label="Has alert">' + ICONS.alert + '</span>' : '') +
                '<span class="chevron">›</span>' +
              '</span>' +
            '</button>';
          }
          html += '</div></div>';
        }
        html += '</div>';
        renderedAnyDayContent = true;
      }
      html += '</div>';
    }

    if (!renderedAnyDayContent) {
      var msg = hiddenByPastTotal > 0
        ? 'All matching items have passed.<br><button type="button" class="empty-action-btn" data-action="toggle-hide-past">Show past items</button>'
        : 'No agenda items match your filters.<br><button type="button" class="empty-action-btn" data-action="reset-filter" data-target="agenda">Clear filters</button>';
      html += '<div class="list-card"><div class="empty-note">' + msg + '</div></div>';
    }

    html += '<p class="footer-note">Powered by BobNotes</p>';
    return html;
  }

  function renderCalStrip(days, activeKey, actionName) {
    var html = '<div class="cal-strip">';
    html += '<button type="button" class="cal-tab cal-tab-all' + (activeKey === 'all' ? ' active' : '') + '" data-action="' + actionName + '" data-day="all">' +
      '<span class="cal-dow">View</span>' +
      '<span class="cal-dom" style="font-size:13px; margin-top:4px;">All</span>' +
      '<span class="cal-dots"></span>' +
    '</button>';

    for (var i = 0; i < days.length; i++) {
      var d = days[i];
      var dotCount = Math.min(3, d.items.length);
      var dots = '';
      for (var k = 0; k < dotCount; k++) dots += '<span class="cal-dot"></span>';
      html += '<button type="button" class="cal-tab' + (activeKey === d.key ? ' active' : '') + '" data-action="' + actionName + '" data-day="' + escapeAttr(d.key) + '">' +
        '<span class="cal-dow">' + escapeHtml(d.dow) + '</span>' +
        '<span class="cal-dom">' + escapeHtml(d.dom) + '</span>' +
        '<span class="cal-dots">' + dots + '</span>' +
      '</button>';
    }
    html += '</div>';
    return html;
  }

  function renderStripPills(values, activeVal, actionName) {
    var html = '<div class="phase-strip">';
    for (var i = 0; i < values.length; i++) {
      var v = values[i];
      var lbl = v === 'all' ? 'All' : v;
      html += '<button type="button" class="filter-pill' + (activeVal === v ? ' active' : '') + '" data-action="' + actionName + '" data-day="' + escapeAttr(v) + '">' + escapeHtml(lbl) + '</button>';
    }
    html += '</div>';
    return html;
  }

  function renderExternalAction(label, iconSvg, href) {
    var safe = safeUrl(href);
    if (!safe) {
      return '<button class="action-btn disabled" aria-disabled="true">' + iconSvg + '<span>' + escapeHtml(label) + '</span></button>';
    }
    return '<a class="action-btn" href="' + escapeAttr(safe) + '" target="_blank" rel="noopener noreferrer">' + iconSvg + '<span>' + escapeHtml(label) + '</span></a>';
  }

  function renderLinkAction(label, iconSvg, list, key) {
    if (!list || list.length === 0) {
      return '<button class="action-btn disabled" aria-disabled="true">' + iconSvg + '<span>' + escapeHtml(label) + '</span></button>';
    }
    var isMulti = list.length > 1;
    return '<button class="action-btn' + (isMulti ? ' multi' : '') + '" data-action="open-link-modal" data-key="' + escapeAttr(key) + '" data-title="' + escapeAttr(label) + '">' +
      (isMulti ? '<span class="action-count">' + list.length + '</span>' : '') +
      iconSvg + '<span>' + escapeHtml(label) + '</span></button>';
  }

  /* ---------- Screen 2: Agenda Row Detail ---------- */

  function renderAgendaDetail() {
    var show = state.show;
    var row = findById(show.agenda, state.selectedAgendaId);
    if (!row) {
      state.view = 'home';
      return renderHome();
    }

    var html = '<div class="top-nav"><button class="back-btn" data-action="go-home">‹ Back</button><span></span></div>';
    html += '<div class="detail-header">' +
      '<p class="detail-kicker">' + escapeHtml(row.type || row.section || 'Session') + '</p>' +
      '<h1 class="detail-title">' + escapeHtml(row.room || row.task || 'Details') + '</h1>' +
      (row.date ? '<p class="detail-sub">' + escapeHtml(row.date) + '</p>' : '') +
    '</div>';

    // Row-specific Alert
    if (settingOn('show_alert_banner', true) && row.alert) {
      html += '<div class="alert-banner alert-banner-single">' +
        '<div class="alert-head-row">' +
          '<span class="alert-badge-group">' + ICONS.alert + '<span class="alert-kicker">Alert</span></span>' +
        '</div>' +
        '<div class="alert-banner-body">' + escapeHtml(row.alert) + '</div>' +
      '</div>';
    }

    // Fields table (auto-hides blank rows)
    var fields = [
      ['Date', row.date],
      ['Start Time', row.startTime],
      ['End Time', row.endTime],
      ['Task / Meeting', row.task],
      ['Room Setup', row.roomSetup]
    ].filter(function (pair) { return !!String(pair[1] || '').trim(); });

    if (fields.length > 0) {
      html += '<div class="detail-card">';
      for (var i = 0; i < fields.length; i++) {
        html += '<div class="kv-row"><span class="kv-label">' + escapeHtml(fields[i][0]) + '</span><span class="kv-val">' + escapeHtml(fields[i][1]) + '</span></div>';
      }
      html += '</div>';
    }

    // Session Agenda (collapsible)
    if (row.sessionAgenda) {
      var sessionCol = state.collapsed.session;
      html += '<div class="content-card' + (sessionCol ? ' is-collapsed' : '') + '">' +
        '<button type="button" class="collapsible-head" aria-expanded="' + (sessionCol ? 'false' : 'true') + '" data-action="toggle-card" data-card="session">' +
          '<span class="content-card-title">Session Agenda</span>' +
          '<span class="collapse-hint">' + (sessionCol ? 'Show ▾' : 'Hide ▴') + '</span>' +
        '</button>' +
        '<div class="collapse-body">' +
          formatSessionAgenda(row.sessionAgenda) +
          (String(row.sessionAgenda).length > 240
            ? '<button type="button" class="collapse-footer-btn" data-action="toggle-card" data-card="session">Collapse session agenda ▴</button>'
            : '') +
        '</div></div>';
    }

    // Notes (collapsible; supports Google Doc URL button cleanly!)
    var hasNotes = !!(row.notes || (row.notesLinks && row.notesLinks.length > 0) || row.additionalNotes);
    if (hasNotes) {
      var notesCol = state.collapsed.notes;
      var notesTrim = String(row.notes || '').trim();
      var isSingleUrl = /^https?:\/\/\S+$/i.test(notesTrim);
      var totalNotesLen = notesTrim.length + String(row.additionalNotes || '').length;
      html += '<div class="content-card' + (notesCol ? ' is-collapsed' : '') + '">' +
        '<button type="button" class="collapsible-head" aria-expanded="' + (notesCol ? 'false' : 'true') + '" data-action="toggle-card" data-card="notes">' +
          '<span class="content-card-title">✏️ Notes</span>' +
          '<span class="collapse-hint">' + (notesCol ? 'Show ▾' : 'Hide ▴') + '</span>' +
        '</button>' +
        '<div class="collapse-body">';
      var hasPrimaryNotes = !!(notesTrim || (row.notesLinks && row.notesLinks.length > 0));
      if (hasPrimaryNotes) {
        html += '<div class="rich-subhead">Notes</div>';
      }
      if (row.notesLinks && row.notesLinks.length > 0 && (isSingleUrl || !notesTrim || notesTrim === row.notesLinks[0].label)) {
        for (var nl = 0; nl < row.notesLinks.length; nl++) {
          var lk = row.notesLinks[nl];
          var safeLk = safeUrl(lk.url);
          if (safeLk) {
            html += '<a class="primary-link-btn" href="' + escapeAttr(safeLk) + '" target="_blank" rel="noopener noreferrer">Open ' + escapeHtml(lk.label || 'Production Notes') + ' ↗</a>';
          }
        }
      } else if (isSingleUrl && safeUrl(notesTrim)) {
        html += '<a class="primary-link-btn" href="' + escapeAttr(notesTrim) + '" target="_blank" rel="noopener noreferrer">Open Production Notes ↗</a>';
      } else if (notesTrim) {
        html += '<div class="rich-text">' + formatRichLines(notesTrim) + '</div>';
        if (row.notesLinks && row.notesLinks.length > 0) {
          for (var nl2 = 0; nl2 < row.notesLinks.length; nl2++) {
            var safeLk2 = safeUrl(row.notesLinks[nl2].url);
            if (safeLk2) {
              html += '<a class="secondary-btn" style="margin-top:10px" href="' + escapeAttr(safeLk2) + '" target="_blank" rel="noopener noreferrer">Open ' + escapeHtml(row.notesLinks[nl2].label || 'Link') + ' ↗</a>';
            }
          }
        }
      }

      if (row.additionalNotes) {
        html += '<div class="rich-subhead">Additional Notes</div>' +
          '<div class="rich-text">' + formatRichLines(row.additionalNotes) + '</div>';
      }
      if (totalNotesLen > 240) {
        html += '<button type="button" class="collapse-footer-btn" data-action="toggle-card" data-card="notes">Collapse notes ▴</button>';
      }
      html += '</div></div>';
    }

    // Equipment (collapsible, interactive _Checks checklists)
    if (settingOn('show_equipment_section', true) && row.equipment) {
      html += renderEquipmentCard(row);
    }

    return html;
  }

  function renderEquipmentCard(row) {
    var checklistsOn = settingOn('enable_checklists', true);
    var parsed = parseEquipmentLines(row.equipment);
    var checks = (state.show && state.show.checks) || {};
    var totalItems = 0;
    var checkedItems = 0;

    var inner = '';
    for (var i = 0; i < parsed.length; i++) {
      var entry = parsed[i];
      if (entry.kind === 'cat') {
        inner += '<div class="equip-cat">' + escapeHtml(entry.text) + '</div>';
      } else {
        totalItems++;
        var itemKey = makeCheckKey(row.id, entry.index, entry.text);
        var isChecked = !!checks[itemKey];
        if (isChecked) checkedItems++;
        if (checklistsOn) {
          inner += '<button class="check-row' + (isChecked ? ' checked' : '') + '" data-action="toggle-check" data-key="' + escapeAttr(itemKey) + '">' +
            '<span class="check-box">' + (isChecked ? ICONS.check : '') + '</span>' +
            '<span class="check-text">' + escapeHtml(entry.text) + '</span>' +
          '</button>';
        } else {
          inner += '<div class="check-row static"><span class="bullet-dot">●</span><span class="check-text">' + escapeHtml(entry.text) + '</span></div>';
        }
      }
    }

    var summary = (checklistsOn && totalItems > 0)
      ? '<span class="checks-summary">' + checkedItems + '/' + totalItems + ' checked</span>'
      : '';
    var equipCol = state.collapsed.equip;

    return '<div class="content-card' + (equipCol ? ' is-collapsed' : '') + '">' +
      '<button type="button" class="collapsible-head" aria-expanded="' + (equipCol ? 'false' : 'true') + '" data-action="toggle-card" data-card="equip">' +
        '<span class="collapsible-title-group"><span class="content-card-title">🛠 Equipment</span>' + summary + '</span>' +
        '<span class="collapse-hint">' + (equipCol ? 'Show ▾' : 'Hide ▴') + '</span>' +
      '</button>' +
      '<div class="collapse-body">' +
        inner +
        (totalItems >= 8
          ? '<button type="button" class="collapse-footer-btn" data-action="toggle-card" data-card="equip">Collapse equipment ▴</button>'
          : '') +
      '</div></div>';
  }

  function renderEquipmentTab() {
    var tab = state.show && state.show.equipmentTab;
    var html = '<div class="top-nav"><button class="back-btn" data-action="go-home">‹ Back</button><span></span></div>';
    html += '<div class="detail-header"><p class="detail-kicker">Pull List / Gear</p><h1 class="detail-title">' + escapeHtml((tab && tab.name) || 'Equipment') + '</h1></div>';

    if (!tab || !tab.rows || tab.rows.length === 0) {
      html += '<div class="content-card"><div class="empty-note">No equipment rows found.</div></div>';
      return html;
    }

    html += '<div class="content-card equip-table-wrap"><table class="equip-table"><thead><tr>';
    for (var h = 0; h < tab.headers.length; h++) {
      html += '<th>' + escapeHtml(tab.headers[h] || '') + '</th>';
    }
    html += '</tr></thead><tbody>';
    for (var r = 0; r < tab.rows.length; r++) {
      html += '<tr>';
      for (var c = 0; c < tab.rows[r].length; c++) {
        var cell = tab.rows[r][c];
        if (cell && typeof cell === 'object' && cell.url && safeUrl(cell.url)) {
          html += '<td><a href="' + escapeAttr(cell.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(cell.text || cell.url) + '</a></td>';
        } else {
          html += '<td>' + escapeHtml(cell || '') + '</td>';
        }
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
    return html;
  }

  /* ---------- Screen 3: Shifts (Matching Airy Master Tour) ---------- */

  function renderShifts() {
    var labor = (state.show && state.show.labor) || [];
    var days = buildDayDescriptors(labor);
    var isMultiDay = days.length >= 2;
    var activeFilterCount = (state.shiftFilter !== 'All' ? 1 : 0) + (state.shiftActivity !== 'All' ? 1 : 0);

    var icsLabel = state.shiftFilter === 'All'
      ? 'Add All (.ics)'
      : 'Add ' + state.shiftFilter.split(' ')[0] + '\'s (.ics)';

    var html = '<div class="top-nav">' +
      '<button class="back-btn" data-action="go-home">‹ Back</button>' +
      '<button class="demo-chip active" data-action="export-all-ics">' + escapeHtml(icsLabel) + '</button>' +
    '</div>';

    html += '<div class="detail-header" style="padding-bottom:6px">' +
      '<p class="detail-kicker">' + escapeHtml((state.show.meta && state.show.meta.locationName) || 'Crew Schedule') + '</p>' +
      '<h1 class="detail-title">Shifts</h1>' +
    '</div>';

    html += '<div class="section-header-row" style="margin-top:8px">' +
      '<h2 class="section-title">' + labor.length + ' Shift' + (labor.length === 1 ? '' : 's') + '</h2>' +
      '<button type="button" class="filter-trigger' + (activeFilterCount ? ' has-active' : '') + '" data-action="open-filter" data-target="shifts">' +
        ICONS.filter + '<span>Filter' + (activeFilterCount ? ' (' + activeFilterCount + ')' : '') + '</span>' +
      '</button>' +
    '</div>';

    if (labor.length === 0) {
      html += '<div class="list-card"><div class="empty-note">No shifts found.</div></div>';
      return html;
    }

    // Day Tabs (multi-day) OR Activity Type pills (single-day)
    if (isMultiDay) {
      html += renderCalStrip(days, state.shiftsDay, 'set-shifts-day');
    } else {
      var singleActs = uniqueFieldValues(labor, 'activityType');
      if (singleActs.length >= 2) {
        html += renderStripPills(['all'].concat(singleActs), state.shiftsDay, 'set-shifts-day');
      }
    }

    // Removable Active Filter Chips
    var chips = [];
    if (state.shiftFilter !== 'All') {
      chips.push('<button type="button" class="active-chip" data-action="clear-filter" data-field="shiftFilter">' + escapeHtml(state.shiftFilter) + ' ×</button>');
    }
    if (state.shiftActivity !== 'All') {
      chips.push('<button type="button" class="active-chip" data-action="clear-filter" data-field="shiftActivity">' + escapeHtml(state.shiftActivity) + ' ×</button>');
    }
    if (chips.length) {
      html += '<div class="active-chips">' + chips.join('') + '</div>';
    }

    var visibleDays = isMultiDay
      ? (state.shiftsDay === 'all' ? days : days.filter(function (d) { return d.key === state.shiftsDay; }))
      : days;

    var renderedAny = false;
    var hiddenByPastTotal = 0;

    for (var di = 0; di < visibleDays.length; di++) {
      var day = visibleDays[di];
      var dayBase = day.items.slice();
      if (!isMultiDay && state.shiftsDay && state.shiftsDay !== 'all') {
        dayBase = dayBase.filter(function (s) { return (s.activityType || 'Shift') === state.shiftsDay; });
      }
      if (state.shiftFilter !== 'All') {
        dayBase = dayBase.filter(function (s) { return s.name === state.shiftFilter; });
      }
      if (state.shiftActivity !== 'All') {
        dayBase = dayBase.filter(function (s) { return s.activityType === state.shiftActivity; });
      }
      var dayVisible = state.hidePast
        ? dayBase.filter(function (s) { return !isItemPast(s); })
        : dayBase;
      hiddenByPastTotal += (dayBase.length - dayVisible.length);

      if (dayBase.length === 0) continue;

      var span = computeDaySpan(dayVisible.length > 0 ? dayVisible : dayBase);
      html += '<div class="group-block">';
      html += '<div class="day-header-row"><h3 class="group-heading">' + escapeHtml(day.label) + '</h3>' +
        (span ? '<span class="day-span">' + escapeHtml(span) + '</span>' : '') + '</div>';

      if (dayVisible.length === 0) {
        html += '<div class="list-card"><div class="empty-note">All ' + dayBase.length + ' shift' + (dayBase.length === 1 ? '' : 's') + ' on this day have passed.<br>' +
          '<button type="button" class="empty-action-btn" data-action="toggle-hide-past">Show past shifts</button></div></div>';
        renderedAny = true;
      } else {
        var groups = groupByTimeWindow(dayVisible);
        html += '<div class="airy-card">';
        for (var gi = 0; gi < groups.length; gi++) {
          var g = groups[gi];
          var isGroup = g.items.length > 1;
          html += '<div class="airy-block">' +
            '<div class="airy-time-col">' +
              '<div class="airy-start">' + escapeHtml(g.start || 'TBD') + '</div>' +
              (g.end ? '<div class="airy-end">' + escapeHtml(g.end) + '</div>' : '') +
            '</div>' +
            '<div class="airy-rows-col' + (isGroup ? ' is-group' : '') + '">';

          for (var ri = 0; ri < g.items.length; ri++) {
            var sh = g.items[ri];
            var headline = sh.name + (sh.role ? ' — ' + sh.role : '');
            var subPartsShift = [];
            if (sh.activityType) subPartsShift.push('<span class="airy-tag">' + escapeHtml(sh.activityType) + '</span>');
            if (sh.notes) subPartsShift.push('<span class="airy-task">' + escapeHtml(sh.notes) + '</span>');
            html += '<button type="button" class="airy-row" data-action="open-shift" data-id="' + escapeAttr(sh.id) + '">' +
              '<div class="airy-row-main">' +
                '<div class="airy-title-line"><span class="airy-title">' + escapeHtml(headline) + '</span></div>' +
                (subPartsShift.length ? '<div class="airy-sub">' + subPartsShift.join('') + '</div>' : '') +
              '</div>' +
              '<span class="chevron">›</span>' +
            '</button>';
          }
          html += '</div></div>';
        }
        html += '</div>';
        renderedAny = true;
      }
      html += '</div>';
    }

    if (!renderedAny) {
      var msg = hiddenByPastTotal > 0
        ? 'All matching shifts have passed.<br><button type="button" class="empty-action-btn" data-action="toggle-hide-past">Show past shifts</button>'
        : 'No shifts match your filters.<br><button type="button" class="empty-action-btn" data-action="reset-filter" data-target="shifts">Clear filters</button>';
      html += '<div class="list-card"><div class="empty-note">' + msg + '</div></div>';
    }

    return html;
  }

  /* ---------- Screen 4: Shift Detail ---------- */

  function renderShiftDetail() {
    var sh = findById(state.show.labor, state.selectedShiftId);
    if (!sh) {
      state.view = 'shifts';
      return renderShifts();
    }

    var html = '<div class="top-nav"><button class="back-btn" data-action="go-shifts">‹ Shifts</button><span></span></div>';
    html += '<div class="detail-header">' +
      '<p class="detail-kicker">' + escapeHtml(sh.role || 'Crew') + '</p>' +
      '<h1 class="detail-title">' + escapeHtml(sh.name || 'Shift') + '</h1>' +
      (sh.date ? '<p class="detail-sub">' + escapeHtml(sh.date) + '</p>' : '') +
    '</div>';

    var fields = [
      ['Date', sh.date],
      ['Start Time', sh.startTime],
      ['End Time', sh.endTime],
      ['Activity Type', sh.activityType],
      ['Notes', sh.notes]
    ].filter(function (pair) { return !!String(pair[1] || '').trim(); });

    html += '<div class="detail-card">';
    for (var i = 0; i < fields.length; i++) {
      html += '<div class="kv-row"><span class="kv-label">' + escapeHtml(fields[i][0]) + '</span><span class="kv-val">' + escapeHtml(fields[i][1]) + '</span></div>';
    }
    html += '</div>';

    var cleanPhone = String(sh.phone || '').replace(/[^\d+]/g, '');
    if (settingOn('show_crew_phone_numbers', true) && cleanPhone.length >= 7) {
      html += '<div class="btn-row-2">' +
        '<a class="secondary-btn" href="tel:' + escapeAttr(cleanPhone) + '">📞 Call</a>' +
        '<a class="secondary-btn" href="sms:' + escapeAttr(cleanPhone) + '">💬 Text</a>' +
      '</div>';
    }

    html += '<button class="primary-link-btn" data-action="export-shift-ics" data-id="' + escapeAttr(sh.id) + '">Add Shift to Calendar (.ics)</button>';
    return html;
  }

  /* ---------- Modals: Document Picker & #1 Filter Bottom Sheet ---------- */

  function formatLinkSource(url) {
    try {
      var u = new URL(url);
      return String(u.hostname || '').replace(/^www\./i, '');
    } catch (err) {
      return '';
    }
  }

  function renderModal() {
    var m = state.modal;
    var valid = [];
    for (var i = 0; i < (m.links || []).length; i++) {
      var lk = m.links[i];
      var safe = safeUrl(lk.url);
      if (safe) valid.push({ label: lk.label || 'Open Link', url: safe });
    }
    var heading = valid.length === 1
      ? escapeHtml(m.title || 'Document')
      : 'Select ' + escapeHtml(m.title || 'Document');
    var html = '<div class="modal-backdrop" data-action="close-modal">' +
      '<div class="modal-sheet" role="dialog" aria-modal="true">' +
        '<h2 class="modal-title">' + heading + '</h2>';
    for (var j = 0; j < valid.length; j++) {
      var item = valid[j];
      var source = formatLinkSource(item.url);
      html += '<a class="modal-link-item" href="' + escapeAttr(item.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="modal-link-main">' +
          '<span class="modal-link-label">' + escapeHtml(item.label) + '</span>' +
          (source ? '<span class="modal-link-sub">' + escapeHtml(source) + '</span>' : '') +
        '</span>' +
        '<span class="chevron">↗</span></a>';
    }
    html += '<button class="modal-cancel" data-action="close-modal">Cancel</button></div></div>';
    return html;
  }

  function renderAlertsModal() {
    var m = state.alertsModal;
    var items = (m && m.items) || [];
    var title = 'Daily Alerts (' + items.length + ')' + (m && m.dayLabel ? ' — ' + m.dayLabel : '');
    var html = '<div class="modal-backdrop" data-action="close-alerts-modal">' +
      '<div class="modal-sheet" role="dialog" aria-modal="true">' +
        '<h2 class="modal-title">' + escapeHtml(title) + '</h2>' +
        '<div class="modal-alerts-list">';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      html += '<button type="button" class="alert-banner alert-banner-btn alert-banner-single" data-action="open-agenda-from-alert" data-id="' + escapeAttr(it.rowId) + '">' +
        '<div class="alert-head-row">' +
          '<span class="alert-badge-group">' +
            ICONS.alert +
            '<span class="alert-kicker">Alert</span>' +
            (it.source ? '<span class="alert-kicker-sep">·</span><span class="alert-room-tag">' + escapeHtml(it.source) + '</span>' : '') +
          '</span>' +
          '<span class="chevron" style="font-size:16px;color:var(--accent)">›</span>' +
        '</div>' +
        '<div class="alert-banner-body">' + escapeHtml(it.text) + '</div>' +
      '</button>';
    }
    html += '</div><button type="button" class="modal-cancel" data-action="close-alerts-modal-btn">Close</button></div></div>';
    return html;
  }

  function renderDrawer() {
    var currentId = state.show ? state.show.sheetId : '';
    var list = (state.shows && state.shows.length > 0) ? state.shows.slice() : [];
    if (list.length === 0 && state.show) {
      list.push({
        sheetId: currentId,
        name: (state.show.meta && state.show.meta.group) || state.show.title || 'Current Show',
        venue: (state.show.meta && state.show.meta.locationName) || '',
        dates: (state.show.meta && state.show.meta.dateRangeShort) || ''
      });
    }

    var html = '<div class="drawer-backdrop" data-action="close-drawer">' +
      '<nav class="drawer-panel" role="dialog" aria-modal="true" aria-label="Active shows">' +
        '<div class="drawer-head">' +
          '<div class="drawer-brand">' +
            '<img src="./icon.svg" alt="" class="drawer-brand-img" />' +
            '<h2 class="drawer-title">Bobby\'s Job Notes</h2>' +
          '</div>' +
          '<button type="button" class="drawer-close-btn" data-action="close-drawer-btn" aria-label="Close menu">' + ICONS.close + '</button>' +
        '</div>' +
        '<p class="drawer-kicker">Active Shows</p>' +
        '<div class="drawer-list">';

    if (list.length === 0) {
      html += '<div class="drawer-empty">' + (state.showsLoading ? 'Loading active shows…' : 'No active shows found.') + '</div>';
    } else {
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        var isCurrent = s.sheetId === currentId;
        var subParts = [];
        if (s.venue) subParts.push(s.venue);
        if (s.dates) subParts.push(s.dates);
        html += '<button type="button" class="drawer-show-btn' + (isCurrent ? ' active' : '') + '" data-action="select-drawer-show" data-sheet-id="' + escapeAttr(s.sheetId) + '">' +
          '<div class="drawer-show-name-row">' +
            (isCurrent ? '<span class="drawer-active-dot"></span>' : '') +
            '<span class="drawer-show-name">' + escapeHtml(s.name || 'Untitled Show') + '</span>' +
          '</div>' +
          (subParts.length ? '<div class="drawer-show-meta">' + escapeHtml(subParts.join(' · ')) + '</div>' : '') +
        '</button>';
      }
      if (state.showsLoading) {
        html += '<div class="drawer-empty" style="padding:8px 12px;font-size:12px;">Checking for other active shows…</div>';
      }
    }

    var inTools = state.view === 'tools' || state.view === 'toolDetail';
    html += '</div>' +
      '<div class="drawer-section-divider"></div>' +
      '<p class="drawer-kicker">Utilities</p>' +
      '<button type="button" class="drawer-tool-btn' + (inTools ? ' active' : '') + '" data-action="open-tools">' +
        '<span class="drawer-tool-icon">' + ICONS.wrench + '</span>' +
        '<span class="drawer-tool-text">' +
          '<span class="drawer-show-name">Tech Tools</span>' +
          '<span class="drawer-show-meta">13 offline calculators &amp; testers</span>' +
        '</span>' +
        '<span class="chevron">›</span>' +
      '</button>' +
      (!isAppInstalled()
        ? '<button type="button" class="drawer-tool-btn drawer-install-btn" data-action="install-app">' +
            '<span class="drawer-tool-icon">' + ICONS.install + '</span>' +
            '<span class="drawer-tool-text">' +
              '<span class="drawer-show-name">Install App</span>' +
              '<span class="drawer-show-meta">Save to phone for offline use</span>' +
            '</span>' +
            '<span class="chevron">›</span>' +
          '</button>'
        : '') +
      '<div class="drawer-footer">Powered by BobNotes</div></nav></div>';
    return html;
  }

  function renderInstallModal() {
    var ios = isIosDevice();
    var step1 = ios
      ? 'Tap the <strong>Share</strong> button ' + ICONS.shareIos + ' at the bottom of Safari.'
      : 'Tap your browser menu (<strong>⋮</strong>) at the top right corner.';
    var step2 = ios
      ? 'Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.'
      : 'Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.';

    return '<div class="modal-backdrop" data-action="close-install-modal">' +
      '<div class="modal-sheet" role="dialog" aria-modal="true" aria-label="Save BobNotes to phone">' +
        '<div class="install-sheet-head">' +
          '<img src="./apple-touch-icon.png" alt="BobNotes" class="install-app-icon" />' +
          '<div>' +
            '<h2 class="modal-title" style="margin:0">Save BobNotes to Phone</h2>' +
            '<p class="install-sub">Works like a real app — even offline</p>' +
          '</div>' +
        '</div>' +
        '<div class="install-steps">' +
          '<div class="install-step"><span class="install-step-num">1</span><p class="install-step-text">' + step1 + '</p></div>' +
          '<div class="install-step"><span class="install-step-num">2</span><p class="install-step-text">' + step2 + '</p></div>' +
        '</div>' +
        '<p class="install-note">All 13 Tech Tools and your last-loaded show stay saved on your phone with zero signal.</p>' +
        '<button type="button" class="primary-link-btn install-done-btn" data-action="close-install-modal-btn">Got it</button>' +
      '</div></div>';
  }

  function renderFilterSheet() {
    var target = state.filterModal;
    var isAgenda = target === 'agenda';
    var html = '<div class="modal-backdrop" data-action="close-filter">' +
      '<div class="modal-sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-head">' +
          '<h2 class="modal-title" style="margin:0">' + (isAgenda ? 'Filter Agenda' : 'Filter Shifts') + '</h2>' +
          '<button type="button" class="sheet-reset-btn" data-action="reset-filter" data-target="' + escapeAttr(target) + '">Reset</button>' +
        '</div>' +
        '<button type="button" class="sheet-switch-row" role="switch" aria-checked="' + (state.hidePast ? 'true' : 'false') + '" data-action="toggle-hide-past">' +
          '<span class="hide-past-label">Hide past ' + (isAgenda ? 'items' : 'shifts') + '</span>' +
          '<span class="switch-track' + (state.hidePast ? ' on' : '') + '"><span class="switch-thumb"></span></span>' +
        '</button>';

    if (isAgenda) {
      var rooms = ['All'].concat(uniqueFieldValues(state.show.agenda || [], 'room'));
      var phases = ['All'].concat(uniqueFieldValues(state.show.agenda || [], 'section'));
      if (rooms.length > 2) {
        html += '<div class="sheet-section"><p class="sheet-section-title">Room</p><div class="sheet-chips">';
        for (var r = 0; r < rooms.length; r++) {
          html += '<button type="button" class="sheet-chip' + (state.agendaRoom === rooms[r] ? ' active' : '') + '" data-action="set-agenda-room" data-val="' + escapeAttr(rooms[r]) + '">' + escapeHtml(rooms[r]) + '</button>';
        }
        html += '</div></div>';
      }
      if (phases.length > 2) {
        html += '<div class="sheet-section"><p class="sheet-section-title">Phase</p><div class="sheet-chips">';
        for (var p = 0; p < phases.length; p++) {
          html += '<button type="button" class="sheet-chip' + (state.agendaPhase === phases[p] ? ' active' : '') + '" data-action="set-agenda-phase" data-val="' + escapeAttr(phases[p]) + '">' + escapeHtml(phases[p]) + '</button>';
        }
        html += '</div></div>';
      }
    } else {
      var names = ['All'].concat(uniqueFieldValues(state.show.labor || [], 'name'));
      var acts = ['All'].concat(uniqueFieldValues(state.show.labor || [], 'activityType'));
      if (names.length > 2) {
        html += '<div class="sheet-section"><p class="sheet-section-title">Crew Member</p><div class="sheet-chips">';
        for (var n = 0; n < names.length; n++) {
          html += '<button type="button" class="sheet-chip' + (state.shiftFilter === names[n] ? ' active' : '') + '" data-action="set-shift-name" data-val="' + escapeAttr(names[n]) + '">' + escapeHtml(names[n]) + '</button>';
        }
        html += '</div></div>';
      }
      if (acts.length > 2) {
        html += '<div class="sheet-section"><p class="sheet-section-title">Activity Type</p><div class="sheet-chips">';
        for (var a = 0; a < acts.length; a++) {
          html += '<button type="button" class="sheet-chip' + (state.shiftActivity === acts[a] ? ' active' : '') + '" data-action="set-shift-activity" data-val="' + escapeAttr(acts[a]) + '">' + escapeHtml(acts[a]) + '</button>';
        }
        html += '</div></div>';
      }
    }

    html += '<button type="button" class="primary-link-btn" style="margin:6px 0 0" data-action="close-filter-btn">Done</button>';
    html += '</div></div>';
    return html;
  }

  /* ---------- Event Binding ---------- */

  function bindEvents() {
    APP.querySelectorAll('[data-action]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        var action = el.getAttribute('data-action');
        if ((action === 'close-modal' || action === 'close-filter' || action === 'close-alerts-modal' || action === 'close-install-modal' || action === 'close-drawer') && ev.target !== el) return;

        var sid = state.show ? state.show.sheetId : '';

        if (action === 'demo-multi') {
          state.demoKey = 'multiday';
          loadDemo(false, 'demo-desmond-nye');
        } else if (action === 'demo-single') {
          state.demoKey = 'singleday';
          loadDemo(false, 'demo-one-day-gala');
        } else if (action === 'demo-hub') {
          loadDemo(true, '');
        } else if (action === 'unlock-hub') {
          var inp = document.getElementById('hubPinInput');
          if (inp && inp.value.trim() === HUB_PIN) {
            state.hubUnlocked = true;
            render();
          } else {
            showToast('Incorrect PIN');
          }
        } else if (action === 'open-hub-show') {
          var openSid = el.getAttribute('data-sheet-id');
          if (state.isDemo) loadDemo(false, openSid);
          else {
            history.pushState(null, '', '?id=' + encodeURIComponent(openSid));
            loadLiveShow(openSid);
          }
        } else if (action === 'copy-crew-link') {
          var cid = el.getAttribute('data-sheet-id');
          copyText(location.origin + location.pathname + '?id=' + encodeURIComponent(cid));
        } else if (action === 'go-home') {
          state.view = 'home';
          render();
          window.scrollTo(0, state.scrollHome || 0);
        } else if (action === 'go-shifts') {
          if (state.view === 'home') state.scrollHome = window.scrollY;
          state.view = 'shifts';
          render();
          window.scrollTo(0, state.scrollShifts || 0);
        } else if (action === 'go-equip-tab') {
          state.scrollHome = window.scrollY;
          state.view = 'equipmentTab';
          render();
          window.scrollTo(0, 0);
        } else if (action === 'open-agenda') {
          state.scrollHome = window.scrollY;
          state.selectedAgendaId = el.getAttribute('data-id');
          state.view = 'agendaDetail';
          render();
          window.scrollTo(0, 0);
        } else if (action === 'open-shift') {
          state.scrollShifts = window.scrollY;
          state.selectedShiftId = el.getAttribute('data-id');
          state.view = 'shiftDetail';
          render();
          window.scrollTo(0, 0);
        } else if (action === 'set-agenda-day') {
          state.agendaDay = el.getAttribute('data-day');
          if (sid) safeSessionSet('bn_ad_' + sid, state.agendaDay);
          render();
        } else if (action === 'set-shifts-day') {
          state.shiftsDay = el.getAttribute('data-day');
          if (sid) safeSessionSet('bn_sd_' + sid, state.shiftsDay);
          render();
        } else if (action === 'open-filter') {
          state.filterModal = el.getAttribute('data-target');
          render();
        } else if (action === 'close-filter' || action === 'close-filter-btn') {
          state.filterModal = null;
          render();
        } else if (action === 'set-agenda-room') {
          state.agendaRoom = el.getAttribute('data-val');
          if (sid) safeSessionSet('bn_ar_' + sid, state.agendaRoom);
          render();
        } else if (action === 'set-agenda-phase') {
          state.agendaPhase = el.getAttribute('data-val');
          if (sid) safeSessionSet('bn_ap_' + sid, state.agendaPhase);
          render();
        } else if (action === 'set-shift-name') {
          state.shiftFilter = el.getAttribute('data-val');
          if (sid) safeSessionSet('bn_sn_' + sid, state.shiftFilter);
          render();
        } else if (action === 'set-shift-activity') {
          state.shiftActivity = el.getAttribute('data-val');
          if (sid) safeSessionSet('bn_sa_' + sid, state.shiftActivity);
          render();
        } else if (action === 'clear-filter') {
          var field = el.getAttribute('data-field');
          if (field === 'agendaRoom' || field === 'agendaPhase' || field === 'shiftFilter' || field === 'shiftActivity') {
            state[field] = 'All';
            var mapKey = { agendaRoom: 'bn_ar_', agendaPhase: 'bn_ap_', shiftFilter: 'bn_sn_', shiftActivity: 'bn_sa_' }[field];
            if (sid) safeSessionSet(mapKey + sid, 'All');
            render();
          }
        } else if (action === 'reset-filter') {
          var tgt = el.getAttribute('data-target');
          if (tgt === 'agenda') {
            state.agendaRoom = 'All';
            state.agendaPhase = 'All';
            if (sid) { safeSessionSet('bn_ar_' + sid, 'All'); safeSessionSet('bn_ap_' + sid, 'All'); }
          } else {
            state.shiftFilter = 'All';
            state.shiftActivity = 'All';
            if (sid) { safeSessionSet('bn_sn_' + sid, 'All'); safeSessionSet('bn_sa_' + sid, 'All'); }
          }
          state.hidePast = true;
          if (sid) safeSessionSet('bn_hp_' + sid, '1');
          render();
        } else if (action === 'toggle-hide-past') {
          state.hidePast = !state.hidePast;
          if (sid) safeSessionSet('bn_hp_' + sid, state.hidePast ? '1' : '0');
          render();
        } else if (action === 'toggle-card') {
          var card = el.getAttribute('data-card');
          if (card === 'general' || card === 'session' || card === 'notes' || card === 'equip') {
            state.collapsed[card] = !state.collapsed[card];
            var keyName = card === 'notes' ? 'bn_nc' : 'bn_col_' + card;
            safeSessionSet(keyName, state.collapsed[card] ? '1' : '0');
            render();
          }
        } else if (action === 'open-link-modal') {
          var key = el.getAttribute('data-key');
          var title = el.getAttribute('data-title');
          state.modal = { title: title, links: (state.show.links && state.show.links[key]) || [] };
          render();
        } else if (action === 'close-modal') {
          state.modal = null;
          render();
        } else if (action === 'open-drawer') {
          state.drawerOpen = true;
          render();
          if (!state.isDemo && (!state.shows || state.shows.length <= 1)) {
            refreshActiveShowsList();
          }
        } else if (action === 'close-drawer' || action === 'close-drawer-btn') {
          state.drawerOpen = false;
          render();
        } else if (action === 'select-drawer-show') {
          cleanupTools();
          var nextSid = el.getAttribute('data-sheet-id');
          state.drawerOpen = false;
          if (!nextSid || (state.show && state.show.sheetId === nextSid)) {
            render();
            return;
          }
          state.view = 'home';
          state.scrollHome = 0;
          state.scrollShifts = 0;
          if (state.isDemo) {
            loadDemo(false, nextSid);
          } else {
            history.pushState(null, '', '?id=' + encodeURIComponent(nextSid));
            loadLiveShow(nextSid);
          }
          window.scrollTo(0, 0);
        } else if (action === 'open-tools') {
          cleanupTools();
          if (state.view === 'home') state.scrollHome = window.scrollY;
          state.drawerOpen = false;
          state.view = 'tools';
          render();
          window.scrollTo(0, 0);
        } else if (action === 'install-app') {
          if (deferredInstallPrompt) {
            state.drawerOpen = false;
            var promptEv = deferredInstallPrompt;
            deferredInstallPrompt = null;
            render();
            promptEv.prompt();
            if (promptEv.userChoice && promptEv.userChoice.then) {
              promptEv.userChoice.then(function () {
                render();
              }).catch(function () {});
            }
          } else {
            state.drawerOpen = false;
            state.installModal = true;
            render();
          }
        } else if (action === 'close-install-modal' || action === 'close-install-modal-btn') {
          state.installModal = false;
          render();
        } else if (action === 'open-tool') {
          cleanupTools();
          state.selectedToolId = el.getAttribute('data-tool');
          state.view = 'toolDetail';
          render();
          window.scrollTo(0, 0);
        } else if (action === 'back-to-tools') {
          cleanupTools();
          state.view = 'tools';
          render();
          window.scrollTo(0, 0);
        } else if (action === 'exit-tools') {
          cleanupTools();
          state.view = 'home';
          render();
          window.scrollTo(0, state.scrollHome || 0);
        } else if (action === 'open-alerts-modal') {
          if (lastDayAlertsPayload && lastDayAlertsPayload.items.length > 0) {
            state.alertsModal = lastDayAlertsPayload;
            render();
          }
        } else if (action === 'close-alerts-modal' || action === 'close-alerts-modal-btn') {
          state.alertsModal = null;
          render();
        } else if (action === 'open-agenda-from-alert') {
          state.alertsModal = null;
          state.scrollHome = window.scrollY;
          state.selectedAgendaId = el.getAttribute('data-id');
          state.view = 'agendaDetail';
          render();
          window.scrollTo(0, 0);
        } else if (action === 'toggle-check') {
          handleToggleCheck(el.getAttribute('data-key'));
        } else if (action === 'export-all-ics') {
          var labor = state.show.labor || [];
          var filtered = labor.filter(function (s) {
            if (state.shiftFilter !== 'All' && s.name !== state.shiftFilter) return false;
            if (state.shiftActivity !== 'All' && s.activityType !== state.shiftActivity) return false;
            return true;
          });
          var visible = state.hidePast ? filtered.filter(function (s) { return !isItemPast(s); }) : filtered;
          downloadIcs(visible.length > 0 ? visible : filtered, state.shiftFilter === 'All' ? 'all-shifts' : state.shiftFilter);
        } else if (action === 'export-shift-ics') {
          var shift = findById(state.show.labor, el.getAttribute('data-id'));
          if (shift) downloadIcs([shift], shift.name + '-shift');
        }
      });
    });
  }

  function cleanupTools() {
    if (window.BOBNOTES_TOOLS && window.BOBNOTES_TOOLS.cleanup) {
      window.BOBNOTES_TOOLS.cleanup();
    }
  }

  function handleToggleCheck(itemKey) {
    if (!state.show || !itemKey) return;
    if (!state.show.checks) state.show.checks = {};
    var nextVal = !state.show.checks[itemKey];
    if (nextVal) state.show.checks[itemKey] = true;
    else delete state.show.checks[itemKey];
    render();

    if (state.isDemo) {
      writeLocalJson('bobnotes_demo_checks_' + state.show.sheetId, state.show.checks);
      return;
    }

    writeLocalJson('bobnotes_show_' + state.show.sheetId, {
      settings: state.settings,
      show: state.show,
      cachedAt: state.cachedAt
    });

    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'toggleCheck',
        sheetId: state.show.sheetId,
        itemKey: itemKey,
        checked: nextVal
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.ok && res.checks) {
          state.show.checks = res.checks;
          writeLocalJson('bobnotes_show_' + state.show.sheetId, {
            settings: state.settings,
            show: state.show,
            cachedAt: res.updatedAt || state.cachedAt
          });
        } else {
          showToast('Saved locally — sync failed');
        }
      })
      .catch(function () {
        showToast('Offline — saved on this phone');
      });
  }

  /* ---------- Parsing & Formatting Helpers ---------- */

  function uniqueFieldValues(items, field) {
    var seen = {};
    var out = [];
    for (var i = 0; i < (items || []).length; i++) {
      var v = String(items[i][field] || '').trim();
      if (v && !seen[v]) {
        seen[v] = true;
        out.push(v);
      }
    }
    return out;
  }

  function parseEquipmentLines(raw) {
    var lines = String(raw || '').split(/\r?\n/);
    var out = [];
    var idx = 0;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (/^(?:🛠\s*)?equipment$/i.test(line)) continue;
      var isBullet = /^[●•\-\*]\s*/.test(line);
      var looksLikeCat = !isBullet && (
        /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(line) ||
        (/^[A-Z0-9\s&\/\-']{3,}$/.test(line) && line === line.toUpperCase())
      );
      if (looksLikeCat) {
        out.push({ kind: 'cat', text: line });
      } else {
        var cleaned = line.replace(/^[●•\-\*]\s*/, '').trim();
        if (cleaned) {
          out.push({ kind: 'item', text: cleaned, index: idx++ });
        }
      }
    }
    return out;
  }

  function makeCheckKey(rowId, idx, text) {
    var slug = String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20);
    return rowId + '_' + idx + '_' + slug;
  }

  function formatSessionAgenda(raw) {
    var normalized = String(raw || '').replace(/\\n/g, '\n');
    var parts = normalized.split(/\r?\n|\s+\|\s+/);
    var cueRe = /^((?:\d{1,2}(?::\d{2})?\s*(?:AM|PM)(?:\s*[–\-]\s*\d{1,2}(?::\d{2})?\s*(?:AM|PM))?|Note))\s*[:\-–—]\s*(.+)$/i;
    var itemsHtml = '';
    for (var i = 0; i < parts.length; i++) {
      var entry = parts[i].trim();
      if (!entry) continue;
      var m = entry.match(cueRe);
      if (m) {
        itemsHtml += '<div class="agenda-cue-row"><span class="agenda-cue-time">' + escapeHtml(m[1]) + '</span><span>' + linkifySafe(m[2]) + '</span></div>';
      } else {
        itemsHtml += '<div class="agenda-cue-row">' + linkifySafe(entry) + '</div>';
      }
    }
    return '<div class="agenda-cue-list">' + itemsHtml + '</div>';
  }

  function buildNotesSnippet(raw) {
    var lines = String(raw || '').replace(/\\n/g, '\n').split(/\r?\n/);
    var picked = [];
    for (var i = 0; i < lines.length && picked.length < 2; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var isHeader = line.length >= 3 && line.length <= 48 && /^[A-Z0-9\s&\/\-:()']+$/.test(line) && /[A-Z]/.test(line) && !/^\d/.test(line);
      if (isHeader) continue;
      var cleaned = line.replace(/^[●•\-\*]\s*/, '').trim();
      if (cleaned) picked.push(cleaned);
    }
    return picked.join(' · ');
  }

  function formatRichLines(raw) {
    var normalized = String(raw || '')
      .replace(/\\n/g, '\n')
      .replace(/\s+\|\s+(?=(?:[●•]|\d{1,2}(?::\d{2})?\s*(?:AM|PM)\s*[:\-–—]|Note\s*:))/gi, '\n');
    var lines = normalized.split(/\r?\n/);
    var html = '';
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var isHeader = line.length >= 3 && line.length <= 48 && /^[A-Z0-9\s&\/\-:()']+$/.test(line) && /[A-Z]/.test(line) && !/^\d/.test(line);
      if (isHeader) {
        html += '<div class="rich-subhead">' + escapeHtml(line) + '</div>';
      } else {
        html += '<p class="rich-line">' + linkifySafe(line) + '</p>';
      }
    }
    return html;
  }

  function linkifySafe(text) {
    var escaped = escapeHtml(text);
    escaped = escaped.replace(/(https?:\/\/[^\s<]+)/gi, function (url) {
      return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + '</a>';
    });
    escaped = escaped.replace(/\b([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})\b/g, function (email) {
      return '<a href="mailto:' + email + '">' + email + '</a>';
    });
    escaped = escaped.replace(/(^|[\s(])(\d{3}[-\.\s]\d{3}[-\.\s]\d{4})\b/g, function (match, pre, num) {
      var digits = num.replace(/\D/g, '');
      return pre + '<a href="tel:' + digits + '">' + num + '</a>';
    });
    return escaped;
  }

  function isItemPast(item) {
    if (!item) return false;
    var iso = item.isoDate || guessIsoFromText(item.date);
    if (!iso) return false;
    var parts = iso.split('-');
    if (parts.length !== 3) return false;
    var y = parseInt(parts[0], 10);
    var mo = parseInt(parts[1], 10) - 1;
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(mo) || isNaN(d)) return false;

    var sMin = parseTimeMinutes(item.startTime);
    var eMin = parseTimeMinutes(item.endTime);
    var endDt;
    if (eMin !== null) {
      endDt = new Date(y, mo, d, Math.floor(eMin / 60), eMin % 60, 0);
      if (sMin !== null && eMin < sMin) endDt.setDate(endDt.getDate() + 1);
    } else if (sMin !== null) {
      endDt = new Date(y, mo, d, Math.floor(sMin / 60), (sMin % 60) + 60, 0);
    } else {
      endDt = new Date(y, mo, d, 23, 59, 59);
    }
    return endDt.getTime() < Date.now();
  }

  function isRowHappeningNow(row) {
    if (!row || !row.isoDate || !row.startTime) return false;
    if (row.isoDate !== getTodayIso()) return false;
    var startMin = parseTimeMinutes(row.startTime);
    if (startMin === null) return false;
    var endMin = parseTimeMinutes(row.endTime);
    if (endMin === null) endMin = startMin + 45;
    if (endMin < startMin) endMin += 1440;
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    return nowMin >= startMin && nowMin < endMin;
  }

  function parseTimeMinutes(str) {
    var m = String(str || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return null;
    var h = parseInt(m[1], 10);
    var min = parseInt(m[2], 10);
    var ampm = m[3] ? m[3].toUpperCase() : '';
    if (ampm === 'PM' && h < 12) h += 12;
    if (ampm === 'AM' && h === 12) h = 0;
    return h * 60 + min;
  }

  /* ---------- .ics Calendar Export ---------- */

  function downloadIcs(shifts, filePrefix) {
    if (!shifts || shifts.length === 0) {
      showToast('No shifts to export');
      return;
    }
    var showName = (state.show.meta && state.show.meta.group) || state.show.title || 'Show';
    var location = (state.show.meta && (state.show.meta.locationName || state.show.meta.address)) || '';
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//BobNotes//Crew Shifts//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];
    var added = 0;

    for (var i = 0; i < shifts.length; i++) {
      var sh = shifts[i];
      var iso = sh.isoDate || guessIsoFromText(sh.date);
      if (!iso) continue;
      var parts = iso.split('-');
      var y = parseInt(parts[0], 10);
      var mo = parseInt(parts[1], 10) - 1;
      var d = parseInt(parts[2], 10);
      var sMin = parseTimeMinutes(sh.startTime);
      var eMin = parseTimeMinutes(sh.endTime);
      if (sMin === null) sMin = 8 * 60;
      if (eMin === null) eMin = sMin + 60;

      var startDt = new Date(y, mo, d, Math.floor(sMin / 60), sMin % 60, 0);
      var endDt = new Date(y, mo, d, Math.floor(eMin / 60), eMin % 60, 0);
      if (endDt <= startDt) endDt.setDate(endDt.getDate() + 1);

      var summary = showName + ' — ' + (sh.name || 'Shift') + (sh.role ? ' (' + sh.role + ')' : '');
      var desc = [
        sh.activityType ? 'Activity: ' + sh.activityType : '',
        sh.notes ? 'Notes: ' + sh.notes : ''
      ].filter(Boolean).join('\\n');

      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + escapeIcs(state.show.sheetId + '-' + (sh.id || i) + '@bobnotes'));
      lines.push('DTSTAMP:' + formatIcsUtc(new Date()));
      lines.push('DTSTART:' + formatIcsLocal(startDt));
      lines.push('DTEND:' + formatIcsLocal(endDt));
      lines.push('SUMMARY:' + escapeIcs(summary));
      if (location && !/^https?:\/\//i.test(location)) {
        lines.push('LOCATION:' + escapeIcs(location));
      }
      if (desc) lines.push('DESCRIPTION:' + escapeIcs(desc));
      lines.push('END:VEVENT');
      added++;
    }

    lines.push('END:VCALENDAR');
    if (added === 0) {
      showToast('Missing shift dates for calendar export');
      return;
    }

    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = String(filePrefix || 'shifts').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Downloaded ' + added + ' shift' + (added === 1 ? '' : 's') + ' (.ics)');
  }

  function guessIsoFromText(text) {
    if (!text) return '';
    var dt = new Date(text);
    if (isNaN(dt.getTime())) return '';
    if (dt.getFullYear() < 2020) dt.setFullYear(new Date().getFullYear());
    return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }

  function formatIcsLocal(dt) {
    return dt.getFullYear() + pad2(dt.getMonth() + 1) + pad2(dt.getDate()) +
      'T' + pad2(dt.getHours()) + pad2(dt.getMinutes()) + '00';
  }

  function formatIcsUtc(dt) {
    return dt.getUTCFullYear() + pad2(dt.getUTCMonth() + 1) + pad2(dt.getUTCDate()) +
      'T' + pad2(dt.getUTCHours()) + pad2(dt.getUTCMinutes()) + pad2(dt.getUTCSeconds()) + 'Z';
  }

  function escapeIcs(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  /* ---------- Utilities ---------- */

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function findById(list, id) {
    for (var i = 0; i < (list || []).length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  var fgAnalysisCache = {};
  var fgAnalysisPending = {};

  function safeImageSrc(val) {
    var s = String(val || '').trim();
    if (!s) return '';
    if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) {
      return s.replace(/\s+/g, '');
    }
    return safeUrl(s);
  }

  function fgSlotClassForStyle(style) {
    if (style === 'alpha-invert') return 'fg-alpha fg-invert';
    if (style === 'alpha-halo') return 'fg-alpha fg-halo';
    if (style === 'alpha') return 'fg-alpha';
    return 'fg-framed';
  }

  function applyFgAnalysisToDom(info) {
    if (!info) return;
    var card = document.getElementById('heroCard');
    if (card) {
      var classes = card.className.split(/\s+/).filter(function (c) {
        return c && c.indexOf('hero-palette-') !== 0;
      });
      classes.push('hero-palette-' + (info.palette || 'spectrum'));
      card.className = classes.join(' ');
    }
    var slot = document.getElementById('heroFgSlot');
    if (slot) {
      slot.className = 'hero-fg-slot ' + fgSlotClassForStyle(info.fgStyle || 'framed');
    }
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var l = (max + min) / 2;
    var h = 0, s = 0;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: h * 360, s: s, l: l };
  }

  function hueToPalette(hue) {
    if (hue >= 340 || hue < 18) return 'red';
    if (hue < 42) return 'orange';
    if (hue < 70) return 'gold';
    if (hue < 162) return 'green';
    if (hue < 200) return 'cyan';
    if (hue < 258) return 'blue';
    return 'purple';
  }

  function analyzeFgImage(src, onResult) {
    var fallback = { palette: 'spectrum', fgStyle: 'framed' };
    if (!src) { onResult(fallback); return; }
    if (fgAnalysisCache[src]) { onResult(fgAnalysisCache[src]); return; }
    if (fgAnalysisPending[src]) {
      fgAnalysisPending[src].push(onResult);
      return;
    }
    fgAnalysisPending[src] = [onResult];

    var finish = function (res) {
      fgAnalysisCache[src] = res;
      var cbs = fgAnalysisPending[src] || [];
      delete fgAnalysisPending[src];
      for (var i = 0; i < cbs.length; i++) cbs[i](res);
    };

    try {
      var img = new Image();
      if (/^https?:\/\//i.test(src)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = function () {
        try {
          var size = 48;
          var canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          var ctx = canvas.getContext('2d');
          if (!ctx || !img.naturalWidth || !img.naturalHeight) {
            finish(fallback);
            return;
          }
          ctx.clearRect(0, 0, size, size);
          var scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
          var dw = Math.max(1, Math.round(img.naturalWidth * scale));
          var dh = Math.max(1, Math.round(img.naturalHeight * scale));
          var dx = Math.floor((size - dw) / 2);
          var dy = Math.floor((size - dh) / 2);
          ctx.drawImage(img, dx, dy, dw, dh);

          var data = ctx.getImageData(0, 0, size, size).data;
          var drawnPixels = 0;
          var transparentInDrawn = 0;
          var cornerTotal = 0;
          var cornerTransparent = 0;
          var opaquePixels = 0;
          var lumaSum = 0;
          var chromaticPixels = 0;
          var sinSum = 0;
          var cosSum = 0;

          for (var y = dy; y < dy + dh; y++) {
            for (var x = dx; x < dx + dw; x++) {
              var idx = (y * size + x) * 4;
              var r = data[idx];
              var g = data[idx + 1];
              var b = data[idx + 2];
              var a = data[idx + 3];
              drawnPixels++;
              if (a < 230) transparentInDrawn++;

              var inCorner = (x < dx + 4 || x >= dx + dw - 4) && (y < dy + 4 || y >= dy + dh - 4);
              if (inCorner) {
                cornerTotal++;
                if (a < 220) cornerTransparent++;
              }

              if (a > 40) {
                opaquePixels++;
                var luma = 0.299 * r + 0.587 * g + 0.114 * b;
                lumaSum += luma;
                var hsl = rgbToHsl(r, g, b);
                if (hsl.s >= 0.22 && hsl.l >= 0.12 && hsl.l <= 0.88) {
                  chromaticPixels++;
                  var rad = (hsl.h * Math.PI) / 180;
                  var weight = hsl.s * (a / 255);
                  sinSum += Math.sin(rad) * weight;
                  cosSum += Math.cos(rad) * weight;
                }
              }
            }
          }

          var alphaRatio = drawnPixels ? (transparentInDrawn / drawnPixels) : 0;
          var cornerAlphaRatio = cornerTotal ? (cornerTransparent / cornerTotal) : 0;
          var hasAlpha = (cornerAlphaRatio >= 0.25) || (alphaRatio >= 0.08);
          var avgLuma = opaquePixels ? (lumaSum / opaquePixels) : 255;
          var chromaticRatio = opaquePixels ? (chromaticPixels / opaquePixels) : 0;

          var palette = 'spectrum';
          if (chromaticRatio >= 0.03 && (Math.abs(sinSum) > 0.001 || Math.abs(cosSum) > 0.001)) {
            var avgHue = (Math.atan2(sinSum, cosSum) * 180) / Math.PI;
            if (avgHue < 0) avgHue += 360;
            palette = hueToPalette(avgHue);
          }

          var fgStyle = 'framed';
          if (hasAlpha) {
            if (avgLuma < 85 && chromaticRatio < 0.08) fgStyle = 'alpha-invert';
            else if (avgLuma < 105) fgStyle = 'alpha-halo';
            else fgStyle = 'alpha';
          }

          finish({ palette: palette, fgStyle: fgStyle });
        } catch (err) {
          finish(fallback);
        }
      };
      img.onerror = function () { finish(fallback); };
      img.src = src;
    } catch (err) {
      finish(fallback);
    }
  }

  function safeUrl(url) {
    var s = String(url || '').trim();
    if (/^(https?:\/\/|tel:|sms:|mailto:)/i.test(s)) return s;
    return '';
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(s) {
    return escapeHtml(s);
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatShortTime(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Crew link copied');
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Crew link copied'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function showToast(msg) {
    var existing = document.querySelector('.toast');
    if (existing) existing.remove();
    if (state.toastTimer) clearTimeout(state.toastTimer);
    var div = document.createElement('div');
    div.className = 'toast';
    div.textContent = msg;
    document.body.appendChild(div);
    state.toastTimer = setTimeout(function () { div.remove(); }, 2200);
  }

  function readLocalJson(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeLocalJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function safeSessionGet(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return null; }
  }

  function safeSessionSet(key, val) {
    try { sessionStorage.setItem(key, val); } catch (e) {}
  }

  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  init();
})();
