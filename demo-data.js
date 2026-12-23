/**
 * Built-in demo shows modeling real 2026 Sheet patterns so Bobby can test
 * every BobNotes screen, toggle, checklist, and modal before connecting /exec.
 */
window.BOBNOTES_DEMO = (function () {
  var defaultSettings = {
    show_disclaimer_banner:  { enabled: false, value: 'Schedule & gear subject to change — confirm updates with PM on site.' },
    highlight_happening_now: { enabled: true,  value: '' },
    show_alert_banner:       { enabled: true,  value: '' },
    show_hero_image:         { enabled: true,  value: '' },
    show_site_quick_info:    { enabled: true,  value: '' },
    show_crew_phone_numbers: { enabled: true,  value: '' },
    show_equipment_section:  { enabled: true,  value: '' },
    show_labor_tab:          { enabled: true,  value: '' },
    show_drive_links:        { enabled: true,  value: '' },
    dark_mode_default:       { enabled: true,  value: '' },
    enable_checklists:       { enabled: true,  value: '' },
    grouping_mode:           { enabled: true,  value: 'auto' }
  };

  var multiDayShow = {
    sheetId: 'demo-desmond-nye',
    title: 'NYE - Desmond - 2026 (Preview)',
    uniqueAgendaDates: 4,
    uniqueLaborDates: 4,
    meta: {
      group: 'Desmond NYE — Kiss Me in Paris',
      locationName: 'The Desmond Hotel',
      address: 'https://maps.app.goo.gl/1FemM1k8U4TBXmFE9',
      addressUrl: 'https://maps.app.goo.gl/1FemM1k8U4TBXmFE9',
      dateRangeShort: 'Dec 28 – Jan 2',
      dateRangeLong: 'December 28, 2026 – January 2, 2027',
      alert: 'Town Hall entrance ONLY for all crew load-in & shifts. Do NOT park at the front portico.',
      heroImage: '',
      siteQuickInfo: 'Load-in: Town Hall Entrance · Parking: Rear Crew Lot · Wi-Fi: Ask PM on site'
    },
    links: {
      diagram: [{ label: 'Ballroom Stage Plot', url: 'https://drive.google.com/' }],
      pullList: [],
      content: [{ label: 'Show Graphics & Loops', url: 'https://drive.google.com/' }],
      ros: [
        { label: 'NYE Master Run of Show', url: 'https://drive.google.com/' },
        { label: 'Band Cue Sheet (12/31)', url: 'https://drive.google.com/' }
      ]
    },
    masterEquipment: '',
    masterNotes: '',
    equipmentTab: {
      name: 'Desmond NYE 2026 - Equipment',
      headers: ['Category', 'Qty', 'Item', 'Area', 'Notes'],
      rows: [
        ['Video', '2', '10k Laser Projector w/ 1.8–2.4 Lens', 'Ballroom', 'Fly/truss or lift'],
        ['Video', '2', '9×16 Fast-Fold Screen (Front)', 'Ballroom', 'Dress kit included'],
        ['Audio', '1', 'Yamaha QL5 + Rio3224', 'FOH', 'Cat5e redundant run'],
        ['Audio', '4', 'Shure Axient Handheld Wireless', 'Stage', 'Include 4× 50\' coax'],
        ['Lighting', '12', 'Chauvet LED Uplights', 'Perimeter', 'Paris warm amber look'],
        ['Camera', '1', 'PTZ Camera Package + SDI', 'Ballroom', 'Program feed to foyer TV']
      ]
    },
    checks: {},
    agenda: [
      {
        id: 'd_r2', sheetRow: 2, section: 'Pre-show', date: 'Monday, December 28', isoDate: '2026-12-28',
        type: 'Call Time', room: 'Town Hall Entrance', startTime: '8:00 AM', endTime: '',
        task: 'Crew arrival & truck unload',
        equipment: '',
        roomSetup: '',
        notes: 'CLIENT & VENUE\nCheck in with PM at Town Hall entrance.\n\nLOGISTICS & CRITICAL RULES\n● Use freight elevator only\n● High-vis vests optional, blacks for show day\n● Call Bobby on arrival: 518-555-0199',
        notesLinks: [],
        additionalNotes: 'Coffee & water available in crew green room.',
        sessionAgenda: '',
        alert: ''
      },
      {
        id: 'd_r3', sheetRow: 3, section: 'Pre-show', date: 'Monday, December 28', isoDate: '2026-12-28',
        type: 'Setup', room: 'Grand Ballroom', startTime: '9:00 AM', endTime: '5:00 PM',
        task: 'Rigging, projection, audio & lighting load-in',
        equipment: '🛠 EQUIPMENT\n\n📺 VIDEO\n● [2] 10k Laser Projectors\n● [2] 9×16 Fast-Fold Screens\n● [1] Barco Event Master / Switcher\n\n🎧 AUDIO\n● [1] Yamaha QL5 + Rio3224\n● [4] QSC K12.2 Fills\n\n🎤 MICS & SOURCES\n● [4] Shure Axient Handheld Wireless\n● [4] 50\' Axient Coax Runs\n\n💡 LIGHTING\n● [12] Uplights + DMX Distribution\n\n🔌 MISC\n● Cable ramps & gaff tape kit',
        roomSetup: 'Ballroom rounds + center dance floor',
        notes: 'Confirm projection mapping alignment before leaving Monday.',
        notesLinks: [],
        additionalNotes: '',
        sessionAgenda: '9:00 AM — Unload & push to Ballroom\n12:00 PM — Lunch break\n1:00 PM — Hang screens & audio mains\n4:30 PM — Power test & sweep',
        alert: 'Verify 4× 50\' Axient coax before wrapping Monday.'
      },
      {
        id: 'd_r4', sheetRow: 4, section: 'Pre-show', date: 'Wednesday, December 30', isoDate: '2026-12-30',
        type: 'Finalize Setup & Test', room: 'Grand Ballroom', startTime: '10:00 AM', endTime: '4:00 PM',
        task: 'Mapping check & audio line check',
        equipment: '🛠 EQUIPMENT\n\n📺 VIDEO\n● [1] Mapping Laptop + Backup\n● [1] 65" Foyer Confidence Monitor',
        roomSetup: 'Show-ready floor plan',
        notes: 'Check RF scan for Ballroom + adjacent suites.',
        notesLinks: [],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      },
      {
        id: 'd_r5', sheetRow: 5, section: 'Show', date: 'Thursday, December 31', isoDate: '2026-12-31',
        type: 'Show Ready', room: 'Grand Ballroom', startTime: '6:00 PM', endTime: '1:00 AM',
        task: 'Kiss Me in Paris NYE Gala & Countdown',
        equipment: '',
        roomSetup: 'Doors 7:00 PM · Countdown 12:00 AM',
        notes: 'All show crew in full show blacks.\nEmail urgent deck swaps: graphics@example.com',
        notesLinks: [],
        additionalNotes: 'Vendor meal break staggered 5:15–5:45 PM.',
        sessionAgenda: '6:00 PM — Show ready\n7:00 PM — Doors & cocktail music\n9:00 PM — Band set 1\n11:55 PM — Midnight countdown\n1:00 AM — Music out',
        alert: ''
      },
      {
        id: 'd_r6', sheetRow: 6, section: 'Post-show', date: 'Saturday, January 2', isoDate: '2027-01-02',
        type: 'Strike', room: 'Grand Ballroom', startTime: '9:00 AM', endTime: '2:00 PM',
        task: 'Full strike & truck load-out',
        equipment: '',
        roomSetup: '',
        notes: 'Friday 1/1 is OFF. Strike begins Saturday morning sharp.',
        notesLinks: [],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      }
    ],
    labor: [
      { id: 's1', date: 'Monday, December 28', isoDate: '2026-12-28', name: 'Bobby Pierce', role: 'PM / Lead', startTime: '8:00 AM', endTime: '5:00 PM', activityType: 'Set', notes: 'Town Hall entrance', phone: '518-555-0199' },
      { id: 's2', date: 'Monday, December 28', isoDate: '2026-12-28', name: 'Tom Culkin', role: 'A1', startTime: '8:00 AM', endTime: '5:00 PM', activityType: 'Set', notes: 'Audio rack & mains', phone: '518-555-0142' },
      { id: 's3', date: 'Wednesday, December 30', isoDate: '2026-12-30', name: 'Bobby Pierce', role: 'PM / Lead', startTime: '10:00 AM', endTime: '4:00 PM', activityType: 'Set', notes: 'Mapping & RF check', phone: '518-555-0199' },
      { id: 's4', date: 'Thursday, December 31', isoDate: '2026-12-31', name: 'Bobby Pierce', role: 'PM / Lead', startTime: '5:00 PM', endTime: '1:30 AM', activityType: 'Show', notes: 'Full show blacks', phone: '518-555-0199' },
      { id: 's5', date: 'Thursday, December 31', isoDate: '2026-12-31', name: 'Tom Culkin', role: 'A1', startTime: '5:00 PM', endTime: '1:30 AM', activityType: 'Show', notes: 'Full show blacks · Band patch', phone: '518-555-0142' },
      { id: 's6', date: 'Saturday, January 2', isoDate: '2027-01-02', name: 'Open Gen Tech', role: 'Gen Tech', startTime: '9:00 AM', endTime: '2:00 PM', activityType: 'Strike', notes: 'Town Hall entrance', phone: '' }
    ]
  };

  var singleDayShow = {
    sheetId: 'demo-one-day-gala',
    title: 'Breakthrough T1D - 2026 (Preview)',
    uniqueAgendaDates: 1,
    uniqueLaborDates: 1,
    meta: {
      group: 'Breakthrough T1D',
      locationName: 'Glen Sanders Mansion',
      address: 'https://maps.app.goo.gl/ZaHAtnkheyBJHDgF8',
      addressUrl: 'https://maps.app.goo.gl/ZaHAtnkheyBJHDgF8',
      dateRangeShort: 'Nov 6th',
      dateRangeLong: 'Nov 6th 11:00 AM - 11:00 PM',
      alert: '',
      heroImage: '',
      siteQuickInfo: ''
    },
    links: {
      diagram: [],
      pullList: [{ label: 'Pull List PDF', url: 'https://drive.google.com/' }],
      content: [],
      ros: [
        { label: 'ROS 1', url: 'https://drive.google.com/' },
        { label: 'ROS 2', url: 'https://drive.google.com/' }
      ]
    },
    masterEquipment: '',
    masterNotes: '',
    equipmentTab: null,
    checks: {},
    agenda: [
      {
        id: 'g_r2', sheetRow: 2, section: 'Pre-show', date: 'Friday, November 6', isoDate: '2026-11-06',
        type: 'Call Time', room: 'Parking Lot', startTime: '11:00 AM', endTime: '',
        task: 'Call time at Glen Sanders',
        equipment: '',
        roomSetup: '',
        notes: 'https://docs.google.com/',
        notesLinks: [{ label: 'Production Notes', url: 'https://docs.google.com/' }],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      },
      {
        id: 'g_r3', sheetRow: 3, section: 'Pre-show', date: 'Friday, November 6', isoDate: '2026-11-06',
        type: 'Setup', room: 'Ballroom', startTime: '11:00 AM', endTime: '5:00 PM',
        task: 'Set up Ballroom',
        equipment: '🛠 EQUIPMENT\n\n📺 VIDEO\n● ATEM Mini Extreme ISO\n● 22"/24" Preview Monitor\n● [2] Lenovo Laptops (1 PPT, 1 OBS / Playback)\n● Perfect Cue (Slide Advancer)\n\n🎧 AUDIO\n● Audio Patch Kit / DIs (100\' XLR Run for Video Audio to DJ)\n\n💡 LIGHTING\n● [12] ADJ Color LED Lekos\n● [12] Chauvet C2 Zoom LED Pars',
        roomSetup: '',
        notes: 'https://docs.google.com/',
        notesLinks: [{ label: 'Production Notes', url: 'https://docs.google.com/' }],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      },
      {
        id: 'g_r4', sheetRow: 4, section: 'Pre-show', date: 'Friday, November 6', isoDate: '2026-11-06',
        type: 'Setup', room: 'Side room', startTime: '11:00 AM', endTime: '5:00 PM',
        task: 'Set up side room',
        equipment: '🛠 EQUIPMENT\n\n📺 VIDEO\n● 55" Monitor (on Rolling Stand)\n● Lenovo Laptop (for TV Playback)',
        roomSetup: '',
        notes: 'https://docs.google.com/',
        notesLinks: [{ label: 'Production Notes', url: 'https://docs.google.com/' }],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      },
      {
        id: 'g_r5', sheetRow: 5, section: 'Show', date: 'Friday, November 6', isoDate: '2026-11-06',
        type: 'Program', room: 'Ballroom', startTime: '6:00 PM', endTime: '9:00 PM',
        task: 'Evening gala program & awards',
        equipment: '',
        roomSetup: '',
        notes: 'Coordinate audio feed handoff with DJ.',
        notesLinks: [],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      },
      {
        id: 'g_r6', sheetRow: 6, section: 'Post-show', date: 'Friday, November 6', isoDate: '2026-11-06',
        type: 'Strike', room: 'Ballroom', startTime: '9:30 PM', endTime: '10:30 PM',
        task: 'Strike Ballroom',
        equipment: '',
        roomSetup: '',
        notes: '',
        notesLinks: [],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      },
      {
        id: 'g_r7', sheetRow: 7, section: 'Post-show', date: 'Friday, November 6', isoDate: '2026-11-06',
        type: 'Load Truck', room: 'Parking Lot', startTime: '10:30 PM', endTime: '11:00 PM',
        task: 'Truck pack & wrap',
        equipment: '',
        roomSetup: '',
        notes: '',
        notesLinks: [],
        additionalNotes: '',
        sessionAgenda: '',
        alert: ''
      }
    ],
    labor: [
      { id: 'gs1', date: 'Friday, November 6', isoDate: '2026-11-06', name: 'Happy', role: 'V1', startTime: '11:00 AM', endTime: '11:00 PM', activityType: 'Set / Show / Strike', notes: 'Dream Lab', phone: '' },
      { id: 'gs2', date: 'Friday, November 6', isoDate: '2026-11-06', name: 'Joe', role: 'V2', startTime: '11:00 AM', endTime: '11:00 PM', activityType: 'Set / Show / Strike', notes: 'Dream Lab', phone: '' },
      { id: 'gs3', date: 'Friday, November 6', isoDate: '2026-11-06', name: 'Bobby', role: 'L1', startTime: '11:00 AM', endTime: '11:00 PM', activityType: 'Set / Show / Strike', notes: '', phone: '' },
      { id: 'gs4', date: 'Friday, November 6', isoDate: '2026-11-06', name: 'Stephen Perry', role: 'Set Hand', startTime: '11:00 AM', endTime: '5:00 PM', activityType: 'Set', notes: '', phone: '' },
      { id: 'gs5', date: 'Friday, November 6', isoDate: '2026-11-06', name: 'Richie Blomberg', role: 'Strike Hand', startTime: '9:00 PM', endTime: '10:00 PM', activityType: 'Strike', notes: '', phone: '' }
    ]
  };

  return {
    settings: defaultSettings,
    showsList: [
      {
        sheetId: multiDayShow.sheetId,
        slug: 'desmond-nye-demo',
        name: 'Desmond NYE (Kiss Me in Paris)',
        venue: 'The Desmond Hotel',
        dates: 'Dec 28 – Jan 2',
        jobNumber: '296162'
      },
      {
        sheetId: singleDayShow.sheetId,
        slug: 'one-day-gala-demo',
        name: 'Breakthrough T1D Gala',
        venue: 'Glen Sanders Mansion',
        dates: 'Nov 6th',
        jobNumber: 'DEMO-1D'
      }
    ],
    showsById: {
      'demo-desmond-nye': multiDayShow,
      'desmond-nye-demo': multiDayShow,
      'demo-one-day-gala': singleDayShow,
      'one-day-gala-demo': singleDayShow
    }
  };
})();
