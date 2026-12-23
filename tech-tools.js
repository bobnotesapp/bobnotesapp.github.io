(function () {
  'use strict';

  var TOOLS = [
    { id: 'delay',   cat: 'Audio',            name: 'Delay Calc',         desc: 'Feet ↔ milliseconds (temp adjusted)', icon: 'ruler' },
    { id: 'tone',    cat: 'Audio',            name: 'Tone Generator',     desc: 'Sine, pink & white noise line check', icon: 'wave' },
    { id: 'rta',     cat: 'Audio',            name: 'Mini RTA / Ring',    desc: 'Live mic spectrum & feedback Hz',     icon: 'bars' },
    { id: 'tap',     cat: 'Audio',            name: 'Tap Tempo',          desc: 'BPM + note delay times in ms',        icon: 'pulse' },
    { id: 'throw',   cat: 'Video',            name: 'Projector Throw',    desc: 'Screen size & lens ratio to dist',    icon: 'proj' },
    { id: 'pattern', cat: 'Video',            name: 'Test Patterns',      desc: 'Full-screen bars, grid & solids',     icon: 'grid' },
    { id: 'screen',  cat: 'Video',            name: 'Screen & Aspect',    desc: '16:9 / 32:9 size & view distances',   icon: 'rect' },
    { id: 'dmx',     cat: 'Lighting & Power', name: 'DMX Address Calc',   desc: 'Next free addr, DIP & patch table',   icon: 'sliders' },
    { id: 'power',   cat: 'Lighting & Power', name: 'Power Load Calc',    desc: '15A / 20A amps, watts & 80% safe',    icon: 'bolt' },
    { id: 'timer',   cat: 'Stage & Utilities',name: 'Stage Timer',        desc: 'Big green / yellow / red clock',      icon: 'clock' },
    { id: 'light',   cat: 'Stage & Utilities',name: 'FOH Stage Light',    desc: 'Dim red, amber or white screen',      icon: 'lamp' },
    { id: 'convert', cat: 'Stage & Utilities',name: 'Quick Converter',    desc: 'ft/m, lbs/kg, in/cm, °F/°C',          icon: 'swap' },
    { id: 'ref',     cat: 'Stage & Utilities',name: 'FOH Quick Ref',      desc: 'XLR, DMX, Fast-Fold & breaker card',  icon: 'book' }
  ];

  var TOOL_ICONS = {
    ruler:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/></svg>',
    wave:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/></svg>',
    bars:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="20" x2="4" y2="14"/><line x1="9" y1="20" x2="9" y2="8"/><line x1="14" y1="20" x2="14" y2="4"/><line x1="19" y1="20" x2="19" y2="11"/></svg>',
    pulse:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    proj:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="10" rx="2"/><path d="M18 10l4-2v8l-4-2M6 12h.01M10 12h4"/></svg>',
    grid:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
    rect:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h10"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    bolt:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    clock:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    lamp:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>',
    swap:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
    book:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };

  /* Active resource handles for clean teardown */
  var audioCtx = null;
  var activeToneNode = null;
  var activeGainNode = null;
  var rtaStream = null;
  var rtaRaf = null;
  var timerInterval = null;
  var overlayEl = null;

  /* Persistent lightweight state across tool opens */
  var powerItems = [
    { name: '12K Projector', watts: 1100 }
  ];
  var powerBreaker = 20;
  var timerState = { totalSec: 600, remainingSec: 600, running: false, fullEl: null };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function findTool(id) {
    for (var i = 0; i < TOOLS.length; i++) {
      if (TOOLS[i].id === id) return TOOLS[i];
    }
    return null;
  }

  function cleanup() {
    if (activeGainNode && audioCtx) {
      try { activeGainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.01); } catch (e) {}
    }
    if (activeToneNode) {
      try { activeToneNode.stop(); } catch (e) {}
      try { activeToneNode.disconnect(); } catch (e) {}
      activeToneNode = null;
    }
    activeGainNode = null;
    if (rtaRaf) {
      cancelAnimationFrame(rtaRaf);
      rtaRaf = null;
    }
    if (rtaStream) {
      try {
        rtaStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (e) {}
      rtaStream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch (e) {}
      audioCtx = null;
    }
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerState.running = false;
    timerState.fullEl = null;
    removeOverlay();
  }

  function removeOverlay() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
    if (overlayEl && overlayEl.parentNode) {
      overlayEl.parentNode.removeChild(overlayEl);
    }
    overlayEl = null;
  }

  function renderMenu() {
    var html = '<div class="top-nav"><button type="button" class="back-btn" data-action="exit-tools">‹ Back</button><span></span></div>' +
      '<div class="detail-header" style="padding-bottom:14px">' +
        '<p class="detail-kicker">Offline Toolbox</p>' +
        '<h1 class="detail-title">Tech Tools</h1>' +
        '<p class="detail-sub">' + TOOLS.length + ' lightweight show-day utilities · zero signal needed</p>' +
      '</div>';

    var cats = ['Audio', 'Video', 'Lighting & Power', 'Stage & Utilities'];
    for (var c = 0; c < cats.length; c++) {
      var cat = cats[c];
      html += '<p class="section-title" style="margin:14px 0 8px 2px">' + esc(cat) + '</p><div class="tool-list-card">';
      for (var i = 0; i < TOOLS.length; i++) {
        var t = TOOLS[i];
        if (t.cat !== cat) continue;
        html += '<button type="button" class="tool-row" data-action="open-tool" data-tool="' + esc(t.id) + '">' +
          '<span class="tool-icon-box">' + TOOL_ICONS[t.icon] + '</span>' +
          '<span class="tool-row-main">' +
            '<span class="tool-row-name">' + esc(t.name) + '</span>' +
            '<span class="tool-row-desc">' + esc(t.desc) + '</span>' +
          '</span>' +
          '<span class="chevron">›</span>' +
        '</button>';
      }
      html += '</div>';
    }
    html += '<p class="footer-note">Powered by BobNotes</p>';
    return html;
  }

  function renderTool(id) {
    var t = findTool(id);
    if (!t) return renderMenu();

    var header = '<div class="top-nav"><button type="button" class="back-btn" data-action="back-to-tools">‹ Tech Tools</button><span></span></div>' +
      '<div class="detail-header" style="padding-bottom:14px">' +
        '<p class="detail-kicker">' + esc(t.cat) + '</p>' +
        '<h1 class="detail-title">' + esc(t.name) + '</h1>' +
        '<p class="detail-sub">' + esc(t.desc) + '</p>' +
      '</div>';

    return header + '<div id="toolBody">' + getToolMarkup(id) + '</div>';
  }

  function getToolMarkup(id) {
    if (id === 'delay') {
      return '<div class="tool-card">' +
        '<div class="tool-chip-row" style="margin-bottom:12px">' +
          '<button type="button" class="sheet-chip" data-temp="50">50°F</button>' +
          '<button type="button" class="sheet-chip active" data-temp="68">68°F</button>' +
          '<button type="button" class="sheet-chip" data-temp="85">85°F</button>' +
        '</div>' +
        '<div class="tool-field-grid">' +
          '<label class="tool-field"><span>Distance (ft)</span><input id="dFeet" class="tool-input" type="number" step="0.1" inputmode="decimal" value="50" /></label>' +
          '<label class="tool-field"><span>Delay (ms)</span><input id="dMs" class="tool-input" type="number" step="0.1" inputmode="decimal" value="44.4" /></label>' +
        '</div>' +
        '<div class="tool-readout-grid">' +
          '<div class="tool-readout"><span class="tool-ro-label">Meters</span><span class="tool-ro-val" id="dMeters">15.2 m</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Speed of Sound</span><span class="tool-ro-val" id="dSpeed">1127 ft/s</span></div>' +
        '</div>' +
        '<p class="tool-hint">Tip: Add ~10–15 ms (Haas effect) to keep localization on the main PA/stage.</p>' +
      '</div>';
    }

    if (id === 'tone') {
      return '<div class="tool-card">' +
        '<div class="tool-chip-row">' +
          '<button type="button" class="sheet-chip active" data-mode="sine" data-freq="1000">1 kHz</button>' +
          '<button type="button" class="sheet-chip" data-mode="sine" data-freq="100">100 Hz</button>' +
          '<button type="button" class="sheet-chip" data-mode="sine" data-freq="440">440 Hz</button>' +
          '<button type="button" class="sheet-chip" data-mode="pink">Pink Noise</button>' +
          '<button type="button" class="sheet-chip" data-mode="white">White Noise</button>' +
        '</div>' +
        '<div class="tool-big-display"><span id="tLabel">1,000 Hz</span><small id="tSub">Sine Wave</small></div>' +
        '<label class="tool-slider-label"><span>Frequency</span><span id="tFreqVal">1000 Hz</span></label>' +
        '<input id="tFreq" class="tool-range" type="range" min="40" max="16000" step="1" value="1000" />' +
        '<label class="tool-slider-label"><span>Level (check gain first!)</span><span id="tVolVal">35%</span></label>' +
        '<input id="tVol" class="tool-range" type="range" min="0" max="100" step="1" value="35" />' +
        '<button type="button" id="tToggle" class="primary-link-btn" style="margin:14px 0 0">▶ Play Tone</button>' +
      '</div>';
    }

    if (id === 'rta') {
      return '<div class="tool-card">' +
        '<div class="tool-readout-grid" style="margin-bottom:10px">' +
          '<div class="tool-readout"><span class="tool-ro-label">Peak Ring Freq</span><span class="tool-ro-val accent" id="rtaPeak">— Hz</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Approx Level</span><span class="tool-ro-val" id="rtaDb">— dBFS</span></div>' +
        '</div>' +
        '<canvas id="rtaCanvas" class="tool-rta-canvas" width="360" height="170"></canvas>' +
        '<div class="tool-btn-row">' +
          '<button type="button" id="rtaToggle" class="primary-link-btn" style="margin:0">Start Mic</button>' +
          '<button type="button" id="rtaHold" class="secondary-btn">Peak Hold: ON</button>' +
        '</div>' +
        '<p class="tool-hint" id="rtaStatus">Phone mics aren\'t lab-calibrated, so use dB as relative only — peak Hz is great for catching feedback rings. Mic access needs <strong>https://</strong> or localhost.</p>' +
      '</div>';
    }

    if (id === 'tap') {
      return '<div class="tool-card">' +
        '<div class="tool-big-display"><span id="tapBpm">—</span><small>BPM (<span id="tapCount">0</span> taps)</small></div>' +
        '<button type="button" id="tapPad" class="tool-tap-pad">TAP</button>' +
        '<div class="tool-readout-grid">' +
          '<div class="tool-readout"><span class="tool-ro-label">1/4 Note</span><span class="tool-ro-val" id="tapQ">—</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">1/8 Note</span><span class="tool-ro-val" id="tapE">—</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Dotted 1/8</span><span class="tool-ro-val" id="tapD">—</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">1/16 Note</span><span class="tool-ro-val" id="tapS">—</span></div>' +
        '</div>' +
        '<button type="button" id="tapReset" class="secondary-btn" style="margin-top:12px">Reset</button>' +
      '</div>';
    }

    if (id === 'throw') {
      return '<div class="tool-card">' +
        '<div class="tool-chip-row" style="margin-bottom:12px">' +
          '<button type="button" class="sheet-chip active" data-tmode="dist">Find Distance</button>' +
          '<button type="button" class="sheet-chip" data-tmode="ratio">Find Throw Ratio</button>' +
        '</div>' +
        '<div class="tool-field-grid">' +
          '<label class="tool-field"><span>Screen Width (ft)</span><input id="pWidth" class="tool-input" type="number" step="0.1" inputmode="decimal" value="16" /></label>' +
          '<label class="tool-field"><span>16:9 Diag (in)</span><input id="pDiag" class="tool-input" type="number" step="1" inputmode="decimal" value="220" /></label>' +
        '</div>' +
        '<label class="tool-field" style="margin-top:10px" id="pRatioWrap"><span>Lens Throw Ratio (e.g. 1.7:1)</span><input id="pRatio" class="tool-input" type="number" step="0.01" inputmode="decimal" value="1.7" /></label>' +
        '<label class="tool-field" style="margin-top:10px;display:none" id="pDistWrap"><span>Projector Distance (ft)</span><input id="pDistIn" class="tool-input" type="number" step="0.1" inputmode="decimal" value="27.2" /></label>' +
        '<div class="tool-chip-row" style="margin-top:10px">' +
          '<button type="button" class="sheet-chip" data-ratio="0.38">.38 UST</button>' +
          '<button type="button" class="sheet-chip" data-ratio="1.2">1.2</button>' +
          '<button type="button" class="sheet-chip" data-ratio="1.7">1.7</button>' +
          '<button type="button" class="sheet-chip" data-ratio="2.6">2.6</button>' +
          '<button type="button" class="sheet-chip" data-ratio="4.1">4.1</button>' +
        '</div>' +
        '<div class="tool-big-display" style="margin-top:12px"><span id="pOut">27.2 ft</span><small id="pOutSub">8.3 m throw distance</small></div>' +
      '</div>';
    }

    if (id === 'pattern') {
      return '<div class="tool-card">' +
        '<p class="tool-hint" style="margin-top:0;margin-bottom:12px">Tap any pattern to go full-screen. Tap anywhere on the pattern to exit.</p>' +
        '<div class="tool-pattern-grid">' +
          '<button type="button" class="tool-pat-btn" data-pat="smpte"><span class="pat-swatch pat-smpte"></span><span>Color Bars</span></button>' +
          '<button type="button" class="tool-pat-btn" data-pat="grid"><span class="pat-swatch pat-grid"></span><span>Alignment Grid</span></button>' +
          '<button type="button" class="tool-pat-btn" data-pat="white"><span class="pat-swatch" style="background:#fff"></span><span>100% White</span></button>' +
          '<button type="button" class="tool-pat-btn" data-pat="black"><span class="pat-swatch" style="background:#000"></span><span>100% Black</span></button>' +
          '<button type="button" class="tool-pat-btn" data-pat="red"><span class="pat-swatch" style="background:#ff0000"></span><span>Red</span></button>' +
          '<button type="button" class="tool-pat-btn" data-pat="green"><span class="pat-swatch" style="background:#00ff00"></span><span>Green</span></button>' +
          '<button type="button" class="tool-pat-btn" data-pat="blue"><span class="pat-swatch" style="background:#0000ff"></span><span>Blue</span></button>' +
        '</div>' +
      '</div>';
    }

    if (id === 'dmx') {
      return '<div class="tool-card">' +
        '<div class="tool-field-grid-3">' +
          '<label class="tool-field"><span>Start Addr</span><input id="dxStart" class="tool-input" type="number" min="1" max="512" inputmode="numeric" value="1" /></label>' +
          '<label class="tool-field"><span>Channels</span><input id="dxCh" class="tool-input" type="number" min="1" max="64" inputmode="numeric" value="16" /></label>' +
          '<label class="tool-field"><span>Fixtures</span><input id="dxQty" class="tool-input" type="number" min="1" max="32" inputmode="numeric" value="4" /></label>' +
        '</div>' +
        '<div class="tool-readout-grid" style="margin-top:12px">' +
          '<div class="tool-readout"><span class="tool-ro-label">Next Free Addr</span><span class="tool-ro-val accent" id="dxNext">65</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Total Used</span><span class="tool-ro-val" id="dxUsed">64 / 512</span></div>' +
        '</div>' +
        '<div id="dxWarn" class="tool-warn" style="display:none"></div>' +
        '<p class="section-title" style="margin:14px 0 6px">Start Addr DIP Switches (1–9)</p>' +
        '<div id="dxDip" class="dip-bank"></div>' +
        '<p class="section-title" style="margin:14px 0 6px">Patch Sheet</p>' +
        '<div id="dxTable" class="dmx-patch-list"></div>' +
      '</div>';
    }

    if (id === 'power') {
      return '<div class="tool-card">' +
        '<div class="tool-chip-row" style="margin-bottom:12px">' +
          '<button type="button" class="sheet-chip' + (powerBreaker === 15 ? ' active' : '') + '" data-brk="15">15A (120V)</button>' +
          '<button type="button" class="sheet-chip' + (powerBreaker === 20 ? ' active' : '') + '" data-brk="20">20A (120V)</button>' +
        '</div>' +
        '<div class="tool-readout-grid">' +
          '<div class="tool-readout"><span class="tool-ro-label">Total Draw</span><span class="tool-ro-val" id="pwAmps">0.0 A</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Total Watts</span><span class="tool-ro-val" id="pwWatts">0 W</span></div>' +
        '</div>' +
        '<div class="pw-bar-track"><div class="pw-bar-fill" id="pwBar"></div></div>' +
        '<p class="tool-hint" id="pwStatus" style="margin-top:6px"></p>' +
        '<div class="tool-chip-row" style="margin:10px 0">' +
          '<button type="button" class="sheet-chip" data-add="12K Proj" data-w="1100">+ 12K Proj 1100W</button>' +
          '<button type="button" class="sheet-chip" data-add="Moving Head" data-w="450">+ Mover 450W</button>' +
          '<button type="button" class="sheet-chip" data-add="Powered Spkr" data-w="350">+ Spkr 350W</button>' +
          '<button type="button" class="sheet-chip" data-add="LED Par" data-w="120">+ LED Par 120W</button>' +
        '</div>' +
        '<div class="tool-add-row">' +
          '<input id="pwName" class="tool-input" type="text" placeholder="Item name" />' +
          '<input id="pwVal" class="tool-input" type="number" step="0.1" inputmode="decimal" placeholder="Watts" style="max-width:86px" />' +
          '<button type="button" id="pwUnit" class="sheet-chip active" style="min-height:40px">W</button>' +
          '<button type="button" id="pwAdd" class="sheet-chip" style="min-height:40px;background:var(--accent);color:#101012;border-color:var(--accent)">Add</button>' +
        '</div>' +
        '<div id="pwList" class="pw-list"></div>' +
        '<button type="button" id="pwClear" class="secondary-btn" style="margin-top:10px">Clear List</button>' +
      '</div>';
    }

    if (id === 'timer') {
      return '<div class="tool-card">' +
        '<div class="tool-chip-row" style="margin-bottom:10px">' +
          '<button type="button" class="sheet-chip" data-min="5">5m</button>' +
          '<button type="button" class="sheet-chip" data-min="10">10m</button>' +
          '<button type="button" class="sheet-chip" data-min="15">15m</button>' +
          '<button type="button" class="sheet-chip" data-min="30">30m</button>' +
          '<button type="button" class="sheet-chip" data-min="60">60m</button>' +
        '</div>' +
        '<div class="tool-timer-face is-green" id="tmFace">10:00</div>' +
        '<div class="tool-btn-row" style="margin-bottom:8px">' +
          '<button type="button" id="tmStart" class="primary-link-btn" style="margin:0">Start</button>' +
          '<button type="button" id="tmPlus" class="secondary-btn">+1 Min</button>' +
        '</div>' +
        '<div class="tool-btn-row">' +
          '<button type="button" id="tmReset" class="secondary-btn">Reset</button>' +
          '<button type="button" id="tmFull" class="secondary-btn">Full Screen</button>' +
        '</div>' +
        '<div class="tool-add-row" style="margin-top:12px">' +
          '<input id="tmCustom" class="tool-input" type="number" min="1" max="300" inputmode="numeric" placeholder="Custom minutes" />' +
          '<button type="button" id="tmSetCustom" class="sheet-chip active" style="min-height:40px">Set</button>' +
        '</div>' +
      '</div>';
    }

    if (id === 'light') {
      return '<div class="tool-card">' +
        '<p class="tool-hint" style="margin-top:0;margin-bottom:10px">Turn your phone into a backstage/FOH reading light. Tap any color to go full-screen.</p>' +
        '<label class="tool-slider-label"><span>Brightness</span><span id="ltBrVal">70%</span></label>' +
        '<input id="ltBr" class="tool-range" type="range" min="15" max="100" value="70" style="margin-bottom:14px" />' +
        '<div class="tool-pattern-grid">' +
          '<button type="button" class="tool-pat-btn" data-light="#b91c1c"><span class="pat-swatch" style="background:#b91c1c"></span><span>Dim Red</span></button>' +
          '<button type="button" class="tool-pat-btn" data-light="#d97706"><span class="pat-swatch" style="background:#d97706"></span><span>Warm Amber</span></button>' +
          '<button type="button" class="tool-pat-btn" data-light="#ffffff"><span class="pat-swatch" style="background:#ffffff"></span><span>Stage White</span></button>' +
        '</div>' +
      '</div>';
    }

    if (id === 'screen') {
      return '<div class="tool-card">' +
        '<div class="tool-chip-row" style="margin-bottom:12px">' +
          '<button type="button" class="sheet-chip active" data-ar="16:9">16:9</button>' +
          '<button type="button" class="sheet-chip" data-ar="4:3">4:3</button>' +
          '<button type="button" class="sheet-chip" data-ar="16:10">16:10</button>' +
          '<button type="button" class="sheet-chip" data-ar="32:9">32:9</button>' +
        '</div>' +
        '<div class="tool-field-grid">' +
          '<label class="tool-field"><span>Width (ft)</span><input id="scW" class="tool-input" type="number" step="0.1" inputmode="decimal" value="16" /></label>' +
          '<label class="tool-field"><span>Diagonal (in)</span><input id="scD" class="tool-input" type="number" step="1" inputmode="decimal" value="220" /></label>' +
        '</div>' +
        '<div class="tool-readout-grid" style="margin-top:12px">' +
          '<div class="tool-readout"><span class="tool-ro-label">Dimensions (W × H)</span><span class="tool-ro-val accent" id="scDim">16.0 × 9.0 ft</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Height (in)</span><span class="tool-ro-val" id="scHIn">108 in</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Min View (1.5×H)</span><span class="tool-ro-val" id="scMin">13.5 ft</span></div>' +
          '<div class="tool-readout"><span class="tool-ro-label">Ideal / Max (3–6×H)</span><span class="tool-ro-val" id="scMax">27–54 ft</span></div>' +
        '</div>' +
      '</div>';
    }

    if (id === 'convert') {
      return '<div class="tool-card">' +
        '<div class="tool-field-grid">' +
          '<label class="tool-field"><span>Feet</span><input id="cFt" class="tool-input" type="number" step="0.1" inputmode="decimal" value="10" /></label>' +
          '<label class="tool-field"><span>Meters</span><input id="cM" class="tool-input" type="number" step="0.01" inputmode="decimal" value="3.05" /></label>' +
        '</div>' +
        '<div class="tool-field-grid" style="margin-top:10px">' +
          '<label class="tool-field"><span>Pounds (lbs)</span><input id="cLb" class="tool-input" type="number" step="0.1" inputmode="decimal" value="50" /></label>' +
          '<label class="tool-field"><span>Kilograms (kg)</span><input id="cKg" class="tool-input" type="number" step="0.01" inputmode="decimal" value="22.68" /></label>' +
        '</div>' +
        '<div class="tool-field-grid" style="margin-top:10px">' +
          '<label class="tool-field"><span>Inches (in)</span><input id="cIn" class="tool-input" type="number" step="0.1" inputmode="decimal" value="12" /></label>' +
          '<label class="tool-field"><span>Centimeters (cm)</span><input id="cCm" class="tool-input" type="number" step="0.1" inputmode="decimal" value="30.5" /></label>' +
        '</div>' +
        '<div class="tool-field-grid" style="margin-top:10px">' +
          '<label class="tool-field"><span>Temp (°F)</span><input id="cF" class="tool-input" type="number" step="1" inputmode="decimal" value="68" /></label>' +
          '<label class="tool-field"><span>Temp (°C)</span><input id="cC" class="tool-input" type="number" step="0.1" inputmode="decimal" value="20" /></label>' +
        '</div>' +
      '</div>';
    }

    if (id === 'ref') {
      return '<div class="detail-card" style="padding:12px 16px">' +
        '<div class="rich-subhead">XLR 3-Pin (Audio)</div>' +
        '<div class="kv-row"><span class="kv-label">Pin 1</span><span class="kv-val">Ground / Shield</span></div>' +
        '<div class="kv-row"><span class="kv-label">Pin 2</span><span class="kv-val">Hot (+)</span></div>' +
        '<div class="kv-row"><span class="kv-label">Pin 3</span><span class="kv-val">Cold (−)</span></div>' +
      '</div>' +
      '<div class="detail-card" style="padding:12px 16px">' +
        '<div class="rich-subhead">DMX-512 (3-Pin &amp; 5-Pin)</div>' +
        '<div class="kv-row"><span class="kv-label">Pin 1</span><span class="kv-val">Common / Shield</span></div>' +
        '<div class="kv-row"><span class="kv-label">Pin 2</span><span class="kv-val">Data − (Cold)</span></div>' +
        '<div class="kv-row"><span class="kv-label">Pin 3</span><span class="kv-val">Data + (Hot)</span></div>' +
        '<div class="kv-row"><span class="kv-label">Pins 4 &amp; 5</span><span class="kv-val">Not Used (Secondary)</span></div>' +
        '<div class="kv-row"><span class="kv-label">Terminator</span><span class="kv-val">120Ω (Pins 2–3)</span></div>' +
      '</div>' +
      '<div class="detail-card" style="padding:12px 16px">' +
        '<div class="rich-subhead">Standard 16:9 Fast-Fold Sizes</div>' +
        '<div class="kv-row"><span class="kv-label">6\' × 10\'8"</span><span class="kv-val">~147" diag</span></div>' +
        '<div class="kv-row"><span class="kv-label">7\'6" × 13\'4"</span><span class="kv-val">~183" diag</span></div>' +
        '<div class="kv-row"><span class="kv-label">9\' × 16\'</span><span class="kv-val">~220" diag</span></div>' +
        '<div class="kv-row"><span class="kv-label">11\'3" × 20\'</span><span class="kv-val">~275" diag</span></div>' +
      '</div>' +
      '<div class="detail-card" style="padding:12px 16px">' +
        '<div class="rich-subhead">120V Breaker Limits (80% Rule)</div>' +
        '<div class="kv-row"><span class="kv-label">15A Circuit</span><span class="kv-val">12A / 1,440W safe (1,800W max)</span></div>' +
        '<div class="kv-row"><span class="kv-label">20A Circuit</span><span class="kv-val">16A / 1,920W safe (2,400W max)</span></div>' +
      '</div>';
    }

    return '';
  }

  function mountTool(id, root) {
    if (!root) return;
    if (id === 'delay') mountDelay(root);
    else if (id === 'tone') mountTone(root);
    else if (id === 'rta') mountRta(root);
    else if (id === 'tap') mountTap(root);
    else if (id === 'throw') mountThrow(root);
    else if (id === 'pattern') mountPattern(root);
    else if (id === 'dmx') mountDmx(root);
    else if (id === 'power') mountPower(root);
    else if (id === 'timer') mountTimer(root);
    else if (id === 'light') mountLight(root);
    else if (id === 'screen') mountScreen(root);
    else if (id === 'convert') mountConvert(root);
  }

  function mountDelay(root) {
    var tempF = 68;
    var fEl = root.querySelector('#dFeet');
    var mEl = root.querySelector('#dMs');
    var mtEl = root.querySelector('#dMeters');
    var spEl = root.querySelector('#dSpeed');
    var speed = function () { return 1087 + 1.1 * (tempF - 32); };
    var fromFeet = function () {
      var ft = parseFloat(fEl.value) || 0;
      var s = speed();
      mEl.value = (ft / s * 1000).toFixed(1);
      mtEl.textContent = (ft * 0.3048).toFixed(2) + ' m';
      spEl.textContent = Math.round(s) + ' ft/s';
    };
    var fromMs = function () {
      var ms = parseFloat(mEl.value) || 0;
      var s = speed();
      var ft = ms / 1000 * s;
      fEl.value = ft.toFixed(1);
      mtEl.textContent = (ft * 0.3048).toFixed(2) + ' m';
      spEl.textContent = Math.round(s) + ' ft/s';
    };
    fEl.addEventListener('input', fromFeet);
    mEl.addEventListener('input', fromMs);
    root.querySelectorAll('[data-temp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('[data-temp]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        tempF = parseFloat(btn.getAttribute('data-temp')) || 68;
        fromFeet();
      });
    });
    fromFeet();
  }

  function makeNoiseBuffer(ctx, pink) {
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var out = buf.getChannelData(0);
    if (!pink) {
      for (var i = 0; i < len; i++) out[i] = Math.random() * 2 - 1;
    } else {
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (var j = 0; j < len; j++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[j] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
        b6 = white * 0.115926;
      }
    }
    return buf;
  }

  function mountTone(root) {
    var mode = 'sine';
    var freq = 1000;
    var playing = false;
    var tLabel = root.querySelector('#tLabel');
    var tSub = root.querySelector('#tSub');
    var tFreq = root.querySelector('#tFreq');
    var tFreqVal = root.querySelector('#tFreqVal');
    var tVol = root.querySelector('#tVol');
    var tVolVal = root.querySelector('#tVolVal');
    var tToggle = root.querySelector('#tToggle');

    var syncLabels = function () {
      if (mode === 'sine') {
        tLabel.textContent = freq.toLocaleString() + ' Hz';
        tSub.textContent = 'Sine Wave';
        tFreq.disabled = false;
      } else {
        tLabel.textContent = mode === 'pink' ? 'Pink Noise' : 'White Noise';
        tSub.textContent = 'Full-range line check';
        tFreq.disabled = true;
      }
      tFreqVal.textContent = freq + ' Hz';
      tVolVal.textContent = tVol.value + '%';
    };

    var stopSound = function () {
      if (activeGainNode && audioCtx) {
        try { activeGainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.015); } catch (e) {}
      }
      var old = activeToneNode;
      activeToneNode = null;
      if (old) {
        setTimeout(function () {
          try { old.stop(); } catch (e) {}
          try { old.disconnect(); } catch (e) {}
        }, 40);
      }
      playing = false;
      tToggle.textContent = '▶ Play Tone';
    };

    var startSound = function () {
      stopSound();
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var g = audioCtx.createGain();
      g.gain.setValueAtTime(0, audioCtx.currentTime);
      g.connect(audioCtx.destination);
      var node;
      if (mode === 'sine') {
        node = audioCtx.createOscillator();
        node.type = 'sine';
        node.frequency.setValueAtTime(freq, audioCtx.currentTime);
      } else {
        node = audioCtx.createBufferSource();
        node.buffer = makeNoiseBuffer(audioCtx, mode === 'pink');
        node.loop = true;
      }
      node.connect(g);
      node.start();
      var target = (parseFloat(tVol.value) / 100) * 0.45;
      g.gain.setTargetAtTime(target, audioCtx.currentTime, 0.02);
      activeToneNode = node;
      activeGainNode = g;
      playing = true;
      tToggle.textContent = '■ Mute Tone';
    };

    root.querySelectorAll('[data-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        mode = btn.getAttribute('data-mode');
        if (btn.getAttribute('data-freq')) {
          freq = parseInt(btn.getAttribute('data-freq'), 10);
          tFreq.value = freq;
        }
        syncLabels();
        if (playing) startSound();
      });
    });

    tFreq.addEventListener('input', function () {
      freq = parseInt(tFreq.value, 10);
      syncLabels();
      if (playing && mode === 'sine' && activeToneNode) {
        activeToneNode.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.015);
      }
    });
    tVol.addEventListener('input', function () {
      syncLabels();
      if (playing && activeGainNode && audioCtx) {
        activeGainNode.gain.setTargetAtTime((parseFloat(tVol.value) / 100) * 0.45, audioCtx.currentTime, 0.015);
      }
    });
    tToggle.addEventListener('click', function () {
      if (playing) stopSound();
      else startSound();
    });
    syncLabels();
  }

  function mountRta(root) {
    var canvas = root.querySelector('#rtaCanvas');
    var ctx2d = canvas.getContext('2d');
    var peakEl = root.querySelector('#rtaPeak');
    var dbEl = root.querySelector('#rtaDb');
    var toggleBtn = root.querySelector('#rtaToggle');
    var holdBtn = root.querySelector('#rtaHold');
    var statusEl = root.querySelector('#rtaStatus');
    var peakHold = true;
    var heldBins = null;

    var drawIdle = function () {
      ctx2d.fillStyle = '#121215';
      ctx2d.fillRect(0, 0, canvas.width, canvas.height);
      ctx2d.strokeStyle = 'rgba(255,255,255,0.08)';
      for (var y = 34; y < canvas.height; y += 34) {
        ctx2d.beginPath(); ctx2d.moveTo(0, y); ctx2d.lineTo(canvas.width, y); ctx2d.stroke();
      }
      ctx2d.fillStyle = '#9a9aa2';
      ctx2d.font = '11px sans-serif';
      ['60', '250', '1k', '4k', '16k'].forEach(function (lbl, i) {
        ctx2d.fillText(lbl, 16 + i * 76, canvas.height - 6);
      });
    };
    drawIdle();

    holdBtn.addEventListener('click', function () {
      peakHold = !peakHold;
      holdBtn.textContent = 'Peak Hold: ' + (peakHold ? 'ON' : 'OFF');
      if (!peakHold) heldBins = null;
    });

    toggleBtn.addEventListener('click', function () {
      if (rtaStream) {
        cleanup();
        toggleBtn.textContent = 'Start Mic';
        drawIdle();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        statusEl.textContent = 'Mic not available on this browser / connection. Use https:// or localhost.';
        return;
      }
      navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      }).then(function (stream) {
        rtaStream = stream;
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        var src = audioCtx.createMediaStreamSource(stream);
        var analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.72;
        src.connect(analyser);

        var freqData = new Uint8Array(analyser.frequencyBinCount);
        var timeData = new Uint8Array(analyser.fftSize);
        var bars = 32;
        heldBins = new Float32Array(bars);
        toggleBtn.textContent = 'Stop Mic';
        statusEl.textContent = 'Listening live — watch Peak Ring Freq for whistling feedback.';

        var sampleRate = audioCtx.sampleRate;
        var loop = function () {
          if (!rtaStream) return;
          analyser.getByteFrequencyData(freqData);
          analyser.getByteTimeDomainData(timeData);

          var sumSq = 0;
          for (var t = 0; t < timeData.length; t++) {
            var v = (timeData[t] - 128) / 128;
            sumSq += v * v;
          }
          var rms = Math.sqrt(sumSq / timeData.length);
          var dbfs = rms > 0.0001 ? Math.max(-90, 20 * Math.log10(rms)) : -90;
          dbEl.textContent = dbfs.toFixed(0) + ' dBFS';

          var maxBin = 0, maxVal = 0;
          for (var b = 2; b < freqData.length; b++) {
            if (freqData[b] > maxVal) { maxVal = freqData[b]; maxBin = b; }
          }
          if (maxVal > 30) {
            var hz = maxBin * (sampleRate / analyser.fftSize);
            peakEl.textContent = hz >= 1000 ? (hz / 1000).toFixed(2) + ' kHz' : Math.round(hz) + ' Hz';
          }

          drawIdle();
          var barW = (canvas.width - 16) / bars;
          for (var i = 0; i < bars; i++) {
            var f0 = 32 * Math.pow(18000 / 32, i / bars);
            var f1 = 32 * Math.pow(18000 / 32, (i + 1) / bars);
            var i0 = Math.max(0, Math.floor(f0 * analyser.fftSize / sampleRate));
            var i1 = Math.min(freqData.length - 1, Math.max(i0, Math.ceil(f1 * analyser.fftSize / sampleRate)));
            var peak = 0;
            for (var k = i0; k <= i1; k++) if (freqData[k] > peak) peak = freqData[k];
            var h = (peak / 255) * (canvas.height - 26);
            ctx2d.fillStyle = peak > 205 ? '#ef4444' : '#f26722';
            ctx2d.fillRect(8 + i * barW + 1, canvas.height - 20 - h, Math.max(2, barW - 2), h);
            if (peakHold && heldBins) {
              if (h > heldBins[i]) heldBins[i] = h;
              else heldBins[i] = Math.max(0, heldBins[i] - 0.6);
              ctx2d.fillStyle = '#f5f5f7';
              ctx2d.fillRect(8 + i * barW + 1, canvas.height - 20 - heldBins[i] - 2, Math.max(2, barW - 2), 2);
            }
          }
          rtaRaf = requestAnimationFrame(loop);
        };
        rtaRaf = requestAnimationFrame(loop);
      }).catch(function () {
        statusEl.textContent = 'Mic permission denied or unavailable.';
      });
    });
  }

  function mountTap(root) {
    var taps = [];
    var bpmEl = root.querySelector('#tapBpm');
    var cntEl = root.querySelector('#tapCount');
    var qEl = root.querySelector('#tapQ');
    var eEl = root.querySelector('#tapE');
    var dEl = root.querySelector('#tapD');
    var sEl = root.querySelector('#tapS');
    root.querySelector('#tapPad').addEventListener('click', function () {
      var now = performance.now();
      if (taps.length > 0 && now - taps[taps.length - 1] > 2800) taps = [];
      taps.push(now);
      if (taps.length > 8) taps.shift();
      cntEl.textContent = taps.length;
      if (taps.length >= 2) {
        var total = taps[taps.length - 1] - taps[0];
        var avgMs = total / (taps.length - 1);
        bpmEl.textContent = (60000 / avgMs).toFixed(1);
        qEl.textContent = Math.round(avgMs) + ' ms';
        eEl.textContent = Math.round(avgMs / 2) + ' ms';
        dEl.textContent = Math.round(avgMs * 0.75) + ' ms';
        sEl.textContent = Math.round(avgMs / 4) + ' ms';
      }
    });
    root.querySelector('#tapReset').addEventListener('click', function () {
      taps = [];
      bpmEl.textContent = '—';
      cntEl.textContent = '0';
      qEl.textContent = eEl.textContent = dEl.textContent = sEl.textContent = '—';
    });
  }

  function mountThrow(root) {
    var mode = 'dist';
    var wEl = root.querySelector('#pWidth');
    var dEl = root.querySelector('#pDiag');
    var rEl = root.querySelector('#pRatio');
    var diEl = root.querySelector('#pDistIn');
    var rWrap = root.querySelector('#pRatioWrap');
    var dWrap = root.querySelector('#pDistWrap');
    var out = root.querySelector('#pOut');
    var sub = root.querySelector('#pOutSub');

    var calc = function () {
      var w = parseFloat(wEl.value) || 0;
      if (mode === 'dist') {
        var r = parseFloat(rEl.value) || 0;
        var dist = w * r;
        out.textContent = dist.toFixed(1) + ' ft';
        sub.textContent = (dist * 0.3048).toFixed(1) + ' m throw distance';
      } else {
        var distIn = parseFloat(diEl.value) || 0;
        var ratio = w > 0 ? (distIn / w) : 0;
        out.textContent = ratio.toFixed(2) + ':1';
        sub.textContent = 'Lens throw ratio needed';
      }
    };
    wEl.addEventListener('input', function () {
      var w = parseFloat(wEl.value) || 0;
      dEl.value = Math.round(w * 12 / 0.8716);
      calc();
    });
    dEl.addEventListener('input', function () {
      var diag = parseFloat(dEl.value) || 0;
      wEl.value = (diag * 0.8716 / 12).toFixed(1);
      calc();
    });
    rEl.addEventListener('input', calc);
    diEl.addEventListener('input', calc);
    root.querySelectorAll('[data-tmode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('[data-tmode]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        mode = btn.getAttribute('data-tmode');
        rWrap.style.display = mode === 'dist' ? 'flex' : 'none';
        dWrap.style.display = mode === 'ratio' ? 'flex' : 'none';
        calc();
      });
    });
    root.querySelectorAll('[data-ratio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        rEl.value = btn.getAttribute('data-ratio');
        mode = 'dist';
        rWrap.style.display = 'flex';
        dWrap.style.display = 'none';
        calc();
      });
    });
    calc();
  }

  function showFullOverlay(className, styleText, innerHtml) {
    removeOverlay();
    var el = document.createElement('div');
    el.className = 'fs-overlay ' + (className || '');
    if (styleText) el.setAttribute('style', styleText);
    el.innerHTML = innerHtml + '<div class="fs-exit-hint">Tap anywhere to exit</div>';
    el.addEventListener('click', removeOverlay);
    document.body.appendChild(el);
    overlayEl = el;
    if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
  }

  function mountPattern(root) {
    root.querySelectorAll('[data-pat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pat = btn.getAttribute('data-pat');
        if (pat === 'smpte') showFullOverlay('pat-smpte-full', '', '');
        else if (pat === 'grid') showFullOverlay('pat-grid-full', '', '<div class="pat-cross-h"></div><div class="pat-cross-v"></div><div class="pat-circle"></div>');
        else if (pat === 'white') showFullOverlay('', 'background:#ffffff', '');
        else if (pat === 'black') showFullOverlay('', 'background:#000000', '');
        else if (pat === 'red') showFullOverlay('', 'background:#ff0000', '');
        else if (pat === 'green') showFullOverlay('', 'background:#00ff00', '');
        else if (pat === 'blue') showFullOverlay('', 'background:#0000ff', '');
      });
    });
  }

  function mountDmx(root) {
    var sEl = root.querySelector('#dxStart');
    var cEl = root.querySelector('#dxCh');
    var qEl = root.querySelector('#dxQty');
    var nextEl = root.querySelector('#dxNext');
    var usedEl = root.querySelector('#dxUsed');
    var warnEl = root.querySelector('#dxWarn');
    var dipEl = root.querySelector('#dxDip');
    var tblEl = root.querySelector('#dxTable');

    var calc = function () {
      var start = Math.max(1, Math.min(512, parseInt(sEl.value, 10) || 1));
      var ch = Math.max(1, Math.min(64, parseInt(cEl.value, 10) || 1));
      var qty = Math.max(1, Math.min(32, parseInt(qEl.value, 10) || 1));
      var total = ch * qty;
      var next = start + total;
      nextEl.textContent = next > 512 ? 'FULL' : String(next);
      usedEl.textContent = total + ' ch';

      if (start + total - 1 > 512) {
        warnEl.style.display = 'block';
        warnEl.textContent = 'Overflow! Exceeds Universe 1 (512 channels) at fixture #' + (Math.floor((512 - start + 1) / ch) + 1) + '.';
      } else {
        warnEl.style.display = 'none';
      }

      var dipHtml = '';
      for (var bit = 0; bit < 9; bit++) {
        var isOn = (start & (1 << bit)) !== 0;
        dipHtml += '<div class="dip-sw' + (isOn ? ' on' : '') + '"><span class="dip-nub"></span><span class="dip-num">' + (bit + 1) + '</span></div>';
      }
      dipEl.innerHTML = dipHtml;

      var rows = '';
      for (var i = 0; i < qty; i++) {
        var a = start + i * ch;
        var b = a + ch - 1;
        var over = b > 512;
        rows += '<div class="kv-row' + (over ? ' is-over' : '') + '"><span class="kv-label">Fixture ' + (i + 1) + '</span><span class="kv-val">' + a + ' – ' + b + (over ? ' (Over)' : '') + '</span></div>';
      }
      tblEl.innerHTML = rows;
    };
    sEl.addEventListener('input', calc);
    cEl.addEventListener('input', calc);
    qEl.addEventListener('input', calc);
    calc();
  }

  function mountPower(root) {
    var unit = 'W';
    var ampsEl = root.querySelector('#pwAmps');
    var wattsEl = root.querySelector('#pwWatts');
    var barEl = root.querySelector('#pwBar');
    var statusEl = root.querySelector('#pwStatus');
    var listEl = root.querySelector('#pwList');
    var nameEl = root.querySelector('#pwName');
    var valEl = root.querySelector('#pwVal');
    var unitBtn = root.querySelector('#pwUnit');

    var redraw = function () {
      var totalW = 0;
      for (var i = 0; i < powerItems.length; i++) totalW += powerItems[i].watts;
      var totalA = totalW / 120;
      var safeA = powerBreaker * 0.8;
      var pct = Math.min(100, (totalA / powerBreaker) * 100);

      ampsEl.textContent = totalA.toFixed(1) + ' A';
      wattsEl.textContent = Math.round(totalW).toLocaleString() + ' W';
      barEl.style.width = pct + '%';
      barEl.style.background = totalA > powerBreaker ? '#ef4444' : (totalA > safeA ? '#eab308' : '#22c55e');
      statusEl.textContent = totalA > powerBreaker
        ? 'OVERLOAD! Exceeds ' + powerBreaker + 'A breaker.'
        : totalA > safeA
          ? 'Above 80% safe continuous limit (' + safeA + 'A / ' + Math.round(safeA * 120) + 'W).'
          : 'Safe — ' + (safeA - totalA).toFixed(1) + 'A remaining under 80% limit.';

      var html = '';
      for (var j = 0; j < powerItems.length; j++) {
        var it = powerItems[j];
        html += '<div class="kv-row"><span class="kv-label">' + esc(it.name) + '</span>' +
          '<span class="kv-val" style="display:flex;align-items:center;gap:8px">' + Math.round(it.watts) + 'W (' + (it.watts / 120).toFixed(1) + 'A)' +
          '<button type="button" class="pw-del" data-del="' + j + '">×</button></span></div>';
      }
      listEl.innerHTML = html || '<p class="tool-hint" style="margin:6px 0 0">No items added yet.</p>';
      listEl.querySelectorAll('[data-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          powerItems.splice(parseInt(b.getAttribute('data-del'), 10), 1);
          redraw();
        });
      });
    };

    root.querySelectorAll('[data-brk]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('[data-brk]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        powerBreaker = parseInt(btn.getAttribute('data-brk'), 10);
        redraw();
      });
    });
    root.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        powerItems.push({ name: btn.getAttribute('data-add'), watts: parseFloat(btn.getAttribute('data-w')) || 0 });
        redraw();
      });
    });
    unitBtn.addEventListener('click', function () {
      unit = unit === 'W' ? 'A' : 'W';
      unitBtn.textContent = unit;
      valEl.placeholder = unit === 'W' ? 'Watts' : 'Amps';
    });
    root.querySelector('#pwAdd').addEventListener('click', function () {
      var v = parseFloat(valEl.value) || 0;
      if (v <= 0) return;
      var w = unit === 'W' ? v : v * 120;
      powerItems.push({ name: nameEl.value.trim() || 'Fixture', watts: w });
      nameEl.value = '';
      valEl.value = '';
      redraw();
    });
    root.querySelector('#pwClear').addEventListener('click', function () {
      powerItems = [];
      redraw();
    });
    redraw();
  }

  function formatTimer(sec) {
    var neg = sec < 0;
    var s = Math.abs(Math.round(sec));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var r = s % 60;
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return (neg ? '-' : '') + (h > 0 ? h + ':' + pad(m) : m) + ':' + pad(r);
  }

  function mountTimer(root) {
    var face = root.querySelector('#tmFace');
    var startBtn = root.querySelector('#tmStart');

    var paint = function () {
      var txt = formatTimer(timerState.remainingSec);
      var cls = timerState.remainingSec <= 30 ? 'is-red' : (timerState.remainingSec <= 120 ? 'is-yellow' : 'is-green');
      face.textContent = txt;
      face.className = 'tool-timer-face ' + cls;
      startBtn.textContent = timerState.running ? 'Pause' : 'Start';
      if (timerState.fullEl) {
        var ft = timerState.fullEl.querySelector('.fs-timer-num');
        if (ft) ft.textContent = txt;
        timerState.fullEl.className = 'fs-overlay fs-timer ' + cls;
      }
    };

    var toggle = function () {
      if (timerState.running) {
        clearInterval(timerInterval);
        timerInterval = null;
        timerState.running = false;
      } else {
        timerState.running = true;
        timerInterval = setInterval(function () {
          timerState.remainingSec -= 1;
          paint();
        }, 1000);
      }
      paint();
    };

    startBtn.addEventListener('click', toggle);
    root.querySelector('#tmPlus').addEventListener('click', function () {
      timerState.remainingSec += 60;
      paint();
    });
    root.querySelector('#tmReset').addEventListener('click', function () {
      clearInterval(timerInterval);
      timerInterval = null;
      timerState.running = false;
      timerState.remainingSec = timerState.totalSec;
      paint();
    });
    root.querySelectorAll('[data-min]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = parseInt(btn.getAttribute('data-min'), 10);
        timerState.totalSec = m * 60;
        timerState.remainingSec = timerState.totalSec;
        paint();
      });
    });
    root.querySelector('#tmSetCustom').addEventListener('click', function () {
      var m = parseFloat(root.querySelector('#tmCustom').value) || 0;
      if (m <= 0) return;
      timerState.totalSec = Math.round(m * 60);
      timerState.remainingSec = timerState.totalSec;
      paint();
    });
    root.querySelector('#tmFull').addEventListener('click', function () {
      removeOverlay();
      var el = document.createElement('div');
      el.className = 'fs-overlay fs-timer is-green';
      el.innerHTML = '<div class="fs-timer-num">' + formatTimer(timerState.remainingSec) + '</div><div class="fs-exit-hint">Tap anywhere to exit</div>';
      el.addEventListener('click', function () {
        timerState.fullEl = null;
        removeOverlay();
      });
      document.body.appendChild(el);
      overlayEl = el;
      timerState.fullEl = el;
      paint();
    });
    paint();
  }

  function mountLight(root) {
    var br = root.querySelector('#ltBr');
    var brVal = root.querySelector('#ltBrVal');
    br.addEventListener('input', function () { brVal.textContent = br.value + '%'; });
    root.querySelectorAll('[data-light]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var hex = btn.getAttribute('data-light');
        var op = (parseFloat(br.value) / 100).toFixed(2);
        showFullOverlay('', 'background:#000', '<div style="position:absolute;inset:0;background:' + hex + ';opacity:' + op + '"></div>');
      });
    });
  }

  function mountScreen(root) {
    var ratios = { '16:9': 16 / 9, '4:3': 4 / 3, '16:10': 16 / 10, '32:9': 32 / 9 };
    var ar = '16:9';
    var wEl = root.querySelector('#scW');
    var dEl = root.querySelector('#scD');
    var dimEl = root.querySelector('#scDim');
    var hInEl = root.querySelector('#scHIn');
    var minEl = root.querySelector('#scMin');
    var maxEl = root.querySelector('#scMax');

    var fromW = function () {
      var r = ratios[ar];
      var w = parseFloat(wEl.value) || 0;
      var h = w / r;
      var diag = Math.sqrt(w * w + h * h) * 12;
      dEl.value = Math.round(diag);
      dimEl.textContent = w.toFixed(1) + ' × ' + h.toFixed(1) + ' ft';
      hInEl.textContent = Math.round(h * 12) + ' in';
      minEl.textContent = (h * 1.5).toFixed(1) + ' ft';
      maxEl.textContent = (h * 3).toFixed(0) + '–' + (h * 6).toFixed(0) + ' ft';
    };
    var fromD = function () {
      var r = ratios[ar];
      var diagFt = (parseFloat(dEl.value) || 0) / 12;
      var h = diagFt / Math.sqrt(r * r + 1);
      var w = h * r;
      wEl.value = w.toFixed(1);
      fromW();
    };
    wEl.addEventListener('input', fromW);
    dEl.addEventListener('input', fromD);
    root.querySelectorAll('[data-ar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('[data-ar]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        ar = btn.getAttribute('data-ar');
        fromW();
      });
    });
    fromW();
  }

  function mountConvert(root) {
    var bindPair = function (idA, idB, aToB, bToA, decA, decB) {
      var a = root.querySelector('#' + idA);
      var b = root.querySelector('#' + idB);
      a.addEventListener('input', function () {
        var v = parseFloat(a.value);
        b.value = isNaN(v) ? '' : aToB(v).toFixed(decB);
      });
      b.addEventListener('input', function () {
        var v = parseFloat(b.value);
        a.value = isNaN(v) ? '' : bToA(v).toFixed(decA);
      });
    };
    bindPair('cFt', 'cM', function (x) { return x * 0.3048; }, function (x) { return x / 0.3048; }, 2, 2);
    bindPair('cLb', 'cKg', function (x) { return x * 0.453592; }, function (x) { return x / 0.453592; }, 1, 2);
    bindPair('cIn', 'cCm', function (x) { return x * 2.54; }, function (x) { return x / 2.54; }, 1, 1);
    bindPair('cF',  'cC',  function (x) { return (x - 32) * 5 / 9; }, function (x) { return x * 9 / 5 + 32; }, 1, 1);
  }

  window.BOBNOTES_TOOLS = {
    list: TOOLS,
    renderMenu: renderMenu,
    renderTool: renderTool,
    mountTool: mountTool,
    cleanup: cleanup
  };
})();
