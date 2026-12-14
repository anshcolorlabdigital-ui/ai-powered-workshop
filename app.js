/* ==========================================================================
   AI POWER ALBUM — Workshop, Class & Dealer Management Portal (app.js)
   Pure Vanilla JS (Works offline via file:/// or hosted HTTP/HTTPS)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'ai_power_album_workshop_db_v3';
  const LEGACY_KEYS = ['ai_power_album_workshop_db_v2', 'ai_power_album_workshop_db_v1'];
  const SESSION_KEY = 'ai_power_album_session_v3';

  const HINDI_DAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const ROLE_THEME_CLASSES = ['theme-guest', 'theme-enduser', 'theme-dealer', 'theme-admin'];

  const VIEW_PERM_MAP = {
    dashboard: 'view_dashboard',
    software: 'view_software',
    workshops: 'view_workshops',
    registration: 'view_registration',
    'add-user': 'view_add_user',
    help: 'view_help',
    attendance: 'view_attendance',
    'tx-sale': 'view_tx_sale',
    'tx-received': 'view_tx_received',
    'tx-expense': 'view_tx_expense',
    'tx-staff': 'view_tx_staff',
    'm-category': 'view_m_category',
    'm-workshop': 'view_m_workshop',
    'm-exphead': 'view_m_exphead',
    'm-price': 'view_m_price',
    'm-dealer': 'view_m_dealer',
    'm-partner': 'view_m_partner',
    'm-staff': 'view_m_staff',
    'm-admin': 'view_m_admin',
    'm-permissions': 'view_m_permissions',
    'r-workshop': 'view_r_workshop',
    'r-staff': 'view_r_staff',
    'r-financial': 'view_r_financial',
    'r-ledger': 'view_r_ledger',
    'r-credentials': 'view_r_credentials',
    user: 'view_user',
    backup: 'view_backup',
    login: 'public'
  };

  const PERMISSION_ROWS = [
    { key: 'view_dashboard', label: 'डैशबोर्ड (Dashboard)' },
    { key: 'view_software', label: 'सॉफ्टवेयर जानकारी व कीमत (Software & Price)' },
    { key: 'view_workshops', label: 'रेगुलर क्लास व वर्कशॉप सूची (Workshops List)' },
    { key: 'view_registration', label: 'ऑनलाइन रजिस्ट्रेशन फॉर्म (Registration Form)' },
    { key: 'view_add_user', label: 'नया सदस्य जोड़ें / एडमिन द्वारा बुकिंग' },
    { key: 'view_help', label: 'सहायता / अनुरोध / सुझाव' },
    { key: 'view_attendance', label: 'उपस्थिति / Geo Check-in (Attendance)' },
    { key: 'view_tx_sale', label: 'लेनदेन: सॉफ्टवेयर सेल (Sale)' },
    { key: 'view_tx_received', label: 'लेनदेन: प्राप्त/भुगतान राशि (Money Received/Paid)' },
    { key: 'view_tx_expense', label: 'लेनदेन: वर्कशॉप खर्च (Expense Entry)' },
    { key: 'view_tx_staff', label: 'लेनदेन: स्टाफ सैलरी/पेमेंट (Staff Payment)' },
    { key: 'view_m_category', label: 'मास्टर: वर्कशॉप कैटेगरी मास्टर (ऑन/ऑफ)' },
    { key: 'view_m_workshop', label: 'मास्टर: क्लास व वर्कशॉप मास्टर' },
    { key: 'view_m_exphead', label: 'मास्टर: खर्च शीर्षक (Expense Head)' },
    { key: 'view_m_price', label: 'मास्टर: प्राइस व ऑफर मास्टर' },
    { key: 'view_m_dealer', label: 'मास्टर: डीलर मास्टर' },
    { key: 'view_m_partner', label: 'मास्टर: पार्टनर व प्रॉफिट शेयर' },
    { key: 'view_m_staff', label: 'मास्टर: स्टाफ मास्टर' },
    { key: 'view_m_admin', label: 'मास्टर: एडमिन यूज़र मास्टर' },
    { key: 'view_m_permissions', label: 'मास्टर: रोल परमिशन मैट्रिक्स' },
    { key: 'view_r_workshop', label: 'रिपोर्ट: क्लास व वर्कशॉप रिपोर्ट' },
    { key: 'view_r_staff', label: 'रिपोर्ट: स्टाफ रिपोर्ट' },
    { key: 'view_r_financial', label: 'रिपोर्ट: फाइनेंशियल पोजीशन व पार्टनर शेयर' },
    { key: 'view_r_ledger', label: 'रिपोर्ट: कैश / बैंक लेजर' },
    { key: 'view_r_credentials', label: 'रिपोर्ट: क्लाइंट यूज़र ID व PIN लिस्ट' },
    { key: 'view_user', label: 'यूज़र / डीलर पोर्टल (User Portal)' },
    { key: 'view_backup', label: 'बैकअप व सिस्टम सेटिंग्स (Backup & Settings)' },
    { key: 'eu_view_pass', label: 'एंड यूज़र पोर्टल: ई-पास कार्ड देखें' },
    { key: 'eu_view_software', label: 'एंड यूज़र पोर्टल: सॉफ्टवेयर डाउनलोड लिंक' },
    { key: 'eu_change_pin', label: 'एंड यूज़र पोर्टल: अपना PIN बदलें' },
    { key: 'dlr_view_sales', label: 'डीलर पोर्टल: अपनी सेल व कमीशन देखें' },
    { key: 'dlr_view_ledger', label: 'डीलर पोर्टल: लेनदेन खाता देखें' },
    { key: 'dlr_change_pass', label: 'डीलर पोर्टल: पासवर्ड बदलें' }
  ];

  function getDefaultRolePermissions() {
    return {
      'End User': {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        view_add_user: false,
        view_help: true,
        view_attendance: true,
        view_tx_sale: false,
        view_tx_received: false,
        view_tx_expense: false,
        view_tx_staff: false,
        view_m_category: false,
        view_m_workshop: false,
        view_m_exphead: false,
        view_m_price: false,
        view_m_dealer: false,
        view_m_partner: false,
        view_m_staff: false,
        view_m_admin: false,
        view_m_permissions: false,
        view_r_workshop: false,
        view_r_staff: false,
        view_r_financial: false,
        view_r_ledger: false,
        view_r_credentials: false,
        view_user: true,
        view_backup: false,
        eu_view_pass: true,
        eu_view_software: true,
        eu_change_pin: true,
        dlr_view_sales: false,
        dlr_view_ledger: false,
        dlr_change_pass: false
      },
      Dealer: {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        view_add_user: true,
        view_help: true,
        view_attendance: true,
        view_tx_sale: true,
        view_tx_received: false,
        view_tx_expense: false,
        view_tx_staff: false,
        view_m_category: false,
        view_m_workshop: false,
        view_m_exphead: false,
        view_m_price: false,
        view_m_dealer: false,
        view_m_partner: false,
        view_m_staff: false,
        view_m_admin: false,
        view_m_permissions: false,
        view_r_workshop: true,
        view_r_staff: false,
        view_r_financial: false,
        view_r_ledger: false,
        view_r_credentials: false,
        view_user: true,
        view_backup: false,
        eu_view_pass: false,
        eu_view_software: true,
        eu_change_pin: false,
        dlr_view_sales: true,
        dlr_view_ledger: true,
        dlr_change_pass: true
      },
      Admin: {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        view_add_user: true,
        view_help: true,
        view_attendance: true,
        view_tx_sale: true,
        view_tx_received: true,
        view_tx_expense: true,
        view_tx_staff: true,
        view_m_category: true,
        view_m_workshop: true,
        view_m_exphead: true,
        view_m_price: true,
        view_m_dealer: true,
        view_m_partner: true,
        view_m_staff: true,
        view_m_admin: true,
        view_m_permissions: true,
        view_r_workshop: true,
        view_r_staff: true,
        view_r_financial: true,
        view_r_ledger: true,
        view_r_credentials: true,
        view_user: true,
        view_backup: true,
        eu_view_pass: true,
        eu_view_software: true,
        eu_change_pin: true,
        dlr_view_sales: true,
        dlr_view_ledger: true,
        dlr_change_pass: true
      }
    };
  }

  function createDefaultData() {
    return {
      settings: {
        companySupportName: 'ANSH COLOR LAB, Bilaspur (C.G.) - SD ALBUM',
        softwareUrl: 'https://sdalbum.com/ai-power-album-download',
        whatsappNumber: '919111999801',
        emailScriptUrl: '',
        sendWelcomeEmail: true
      },
      pricing: {
        mrp: 10000,
        discountName: 'सॉफ्टवेयर लॉन्चिंग ऑफर',
        discountBadge: '(Limited Time)',
        discountPct: 30,
        offerEnabled: true,
        offerTitle: 'अतिरिक्त छूट',
        offerExtraType: 'flat',
        offerExtraValue: 1000,
        offerEarlyEnabled: true,
        offerEarlyTitle: 'फर्स्ट हॉल एंट्री / अर्ली अटेंडेंस ऑफर',
        offerEarlyCount: 5,
        offerEarlyType: 'flat',
        offerEarlyValue: 500,
        offerFirstBookEnabled: true,
        offerFirstBookTitle: 'फर्स्ट बुकिंग स्पेशल ऑफर',
        offerFirstBookCount: 5,
        offerFirstBookType: 'flat',
        offerFirstBookValue: 500,
        offer4Enabled: true,
        offer4Title: 'केवल वर्कशॉप और रेगुलर क्लास के दिन बुक करने पर अतिरिक्त छूट + 1 साल की फ्री एआई अपडेट',
        offer5Enabled: false,
        offer5Title: '',
        offer5Type: 'none',
        offer5Value: 0,
        offerNote: ''
      },
      categories: [
        {
          id: 'CAT-ONLINE',
          name: 'रेगुलर क्लास (ऑनलाइन)',
          mode: 'Online',
          enabled: true,
          allowDeveloper: true,
          allowDealer: true
        },
        {
          id: 'CAT-OFFLINE',
          name: 'वर्कशॉप (ऑफलाइन हॉल)',
          mode: 'Offline',
          enabled: true,
          allowDeveloper: true,
          allowDealer: true
        }
      ],
      workshops: [
        {
          id: 'WS-101',
          categoryId: 'CAT-ONLINE',
          mode: 'Online',
          organizerType: 'Developer',
          organizerName: 'ANSH COLOR LAB',
          contactNo: '9111999801',
          title: 'AI Photo Selection & Fast Album Live Class',
          city: 'BILASPUR (Zoom Live)',
          duration: 'एक घंटा',
          venue: 'Zoom Live / Google Meet लिंक SMS द्वारा',
          date: '2026-12-11',
          time: '11:00 AM - 12:00 PM',
          lat: 22.0797,
          lng: 82.1409,
          radiusMeters: 300,
          capacity: 150,
          status: 'Active'
        },
        {
          id: 'WS-102',
          mode: 'Offline',
          organizerType: 'Dealer',
          organizerName: 'AMIT BEGRAI (इंचार्ज)',
          contactNo: '9301189261',
          title: 'मुंगेली लाइव वेडिंग एल्बम वर्कशॉप',
          city: 'MUNGELI (C.G.)',
          duration: '4 घंटे',
          venue: 'HOTEL PUNIT, NEAR VAISHNAV HOTEL CHOWK',
          date: '2026-12-15',
          time: '11:00 AM - 03:00 PM',
          lat: 22.0652,
          lng: 81.6869,
          radiusMeters: 250,
          capacity: 60,
          status: 'Active'
        },
        {
          id: 'WS-103',
          mode: 'Online',
          organizerType: 'Developer',
          organizerName: 'ANSH COLOR LAB',
          contactNo: '9111999804',
          title: 'AI Color Correction & PSD Sheet Automation',
          city: 'ONLINE (All India)',
          duration: 'एक घंटा',
          venue: 'Zoom Live / लिंक रजिस्टर्ड मोबाइल पर',
          date: '2026-12-16',
          time: '11:00 AM - 12:00 PM',
          lat: 22.0797,
          lng: 82.1409,
          radiusMeters: 300,
          capacity: 200,
          status: 'Active'
        },
        {
          id: 'WS-104',
          mode: 'Offline',
          organizerType: 'Dealer',
          organizerName: 'NITIN SHARMA (इंचार्ज)',
          contactNo: '9301189261',
          title: 'रायगढ़ मेगा एल्बम डिजाइनिंग सेमिनार',
          city: 'RAIGARH (C.G.)',
          duration: '4 घंटे',
          venue: 'HOTEL CELEBRATION POINT, STATION ROAD',
          date: '2026-12-20',
          time: '11:00 AM - 03:00 PM',
          lat: 21.8974,
          lng: 83.395,
          radiusMeters: 250,
          capacity: 80,
          status: 'Active'
        },
        {
          id: 'WS-105',
          mode: 'Offline',
          organizerType: 'Developer',
          organizerName: 'SD ALBUM TEAM',
          contactNo: '9111999801',
          title: 'रायपुर AI पावर एल्बम मास्टरक्लास',
          city: 'RAIPUR (C.G.)',
          duration: '4 घंटे',
          venue: 'HOTEL BABAYLON INN, VIP ROAD',
          date: '2026-12-27',
          time: '11:00 AM - 03:00 PM',
          lat: 21.2514,
          lng: 81.6296,
          radiusMeters: 250,
          capacity: 100,
          status: 'Active'
        },
        {
          id: 'WS-106',
          categoryId: 'CAT-ONLINE',
          mode: 'Online',
          organizerType: 'Dealer',
          organizerName: 'अमित बेगराई (डीलर लाइव बैच)',
          contactNo: '9301189261',
          title: 'डीलर विशेष ऑनलाइन AI एल्बम ट्रेनिंग क्लास',
          city: 'BILASPUR / ONLINE',
          duration: 'एक घंटा',
          venue: 'Zoom Live लिंक (डीलर द्वारा संचालित)',
          date: '2026-12-22',
          time: '04:00 PM - 05:00 PM',
          lat: 22.0797,
          lng: 82.1409,
          radiusMeters: 300,
          capacity: 100,
          status: 'Active'
        }
      ],
      registrations: [
        {
          id: 'REG-1001',
          name: 'राजेश वर्मा',
          mobile: '9826101101',
          clientCity: 'बिलासपुर',
          email: 'rajesh.studio@example.com',
          studio: 'राजेश डिजिटल स्टूडियो',
          workshopId: 'WS-102',
          mode: 'Offline',
          city: 'MUNGELI (C.G.)',
          date: '2026-12-15',
          time: '11:00 AM - 03:00 PM',
          userId: '9826101101',
          pin: '4521',
          status: 'Attended',
          attendanceMethod: 'Admin Desk',
          checkinAt: '2026-12-15T11:10:00',
          purchased: true,
          finalAmount: 10800,
          payMode: 'UPI',
          dealerId: 'DLR-101',
          commissionAmount: 1620,
          licenseKey: 'SD-AI-2026-8801',
          rescheduledFrom: '',
          note: 'फुल डेमो के बाद लाइसेंस एक्टिवेटेड',
          createdAt: '2026-12-08T10:15:00'
        },
        {
          id: 'REG-1002',
          name: 'संदीप साहू',
          mobile: '9826101102',
          clientCity: 'मुंगेली',
          email: '',
          studio: 'साहू कलर लैब',
          workshopId: 'WS-102',
          mode: 'Offline',
          city: 'MUNGELI (C.G.)',
          date: '2026-12-15',
          time: '11:00 AM - 03:00 PM',
          userId: '9826101102',
          pin: '7319',
          status: 'Absent',
          attendanceMethod: '',
          checkinAt: '',
          purchased: false,
          finalAmount: 0,
          payMode: '',
          dealerId: '',
          commissionAmount: 0,
          licenseKey: '',
          rescheduledFrom: '',
          note: 'री-शेड्यूल फॉलोअप के लिए कॉल करना है',
          createdAt: '2026-12-09T12:40:00'
        },
        {
          id: 'REG-1003',
          name: 'पंकज देवांगन',
          mobile: '9826101103',
          clientCity: 'रायगढ़',
          email: 'pankaj.photo@example.com',
          studio: 'शुभम वेडिंग फोटोग्राफी',
          workshopId: 'WS-101',
          mode: 'Online',
          city: 'BILASPUR (Zoom Live)',
          date: '2026-12-11',
          time: '11:00 AM - 12:00 PM',
          userId: '9826101103',
          pin: '6194',
          status: 'Registered',
          attendanceMethod: '',
          checkinAt: '',
          purchased: false,
          finalAmount: 0,
          payMode: '',
          dealerId: '',
          commissionAmount: 0,
          licenseKey: '',
          rescheduledFrom: '',
          note: '',
          createdAt: '2026-12-10T09:20:00'
        }
      ],
      expenseHeads: [
        { id: 'EH-1', name: 'भवन / हॉल किराया (Venue Rent)' },
        { id: 'EH-2', name: 'नाश्ता-पानी (Tea & Snacks)' },
        { id: 'EH-3', name: 'भोजन व्यवस्था (Lunch / Dinner)' },
        { id: 'EH-4', name: 'आना-जाना / ट्रैवलिंग (Travelling)' },
        { id: 'EH-5', name: 'प्रचार, बैनर व प्रोजेक्टर (Promotion)' }
      ],
      expenses: [
        {
          id: 'EXP-1',
          workshopId: 'WS-102',
          headId: 'EH-1',
          amount: 4500,
          date: '2026-12-10',
          paidBy: 'Cash',
          note: 'होटल पुनीत हॉल एडवांस बुकिंग'
        },
        {
          id: 'EXP-2',
          workshopId: 'WS-102',
          headId: 'EH-2',
          amount: 1800,
          date: '2026-12-10',
          paidBy: 'UPI',
          note: 'चाय-नाश्ता व पानी एडवांस'
        }
      ],
      dealers: [
        {
          id: 'DLR-101',
          name: 'अमित बेगराई (बिलासपुर डीलर)',
          city: 'बिलासपुर',
          mobile: '9301189261',
          email: 'amit.dealer@example.com',
          userId: 'DLR101',
          password: 'dealer123',
          commType: 'percent',
          commValue: 15,
          target: 15
        },
        {
          id: 'DLR-102',
          name: 'नितिन शर्मा (रायगढ़ डीलर)',
          city: 'रायगढ़',
          mobile: '9826199804',
          email: 'nitin.dealer@example.com',
          userId: 'DLR102',
          password: '1234',
          commType: 'flat',
          commValue: 1500,
          target: 10
        }
      ],
      partners: [
        { id: 'PRT-1', name: 'SD ALBUM (मुख्य डेवलपर)', mobile: '9111999801', sharePct: 50, roleNote: 'सॉफ्टवेयर डेवलपमेंट व अपडेट' },
        { id: 'PRT-2', name: 'ANSH COLOR LAB (मार्केटिंग)', mobile: '9111999804', sharePct: 30, roleNote: 'वर्कशॉप संचालन व मार्केटिंग' },
        { id: 'PRT-3', name: 'सपोर्ट व ट्रेनिंग पार्टनर', mobile: '9301189261', sharePct: 20, roleNote: 'टेक्निकल सपोर्ट व इंस्टॉलेशन' }
      ],
      staff: [
        { id: 'STF-1', name: 'रवि कश्यप', mobile: '9981100011', role: 'टेक्निकल डेमो ट्रेनर', salary: 18000, city: 'बिलासपुर' },
        { id: 'STF-2', name: 'मनीष पटेल', mobile: '9981100022', role: 'रजिस्ट्रेशन व कॉल सपोर्ट', salary: 12000, city: 'बिलासपुर' }
      ],
      staffPayments: [
        { id: 'SP-1', staffId: 'STF-1', type: 'Salary', amount: 9000, date: '2026-12-05', mode: 'Bank Transfer', note: 'दिसंबर हाफ सैलरी' }
      ],
      ledger: [
        {
          id: 'LED-1',
          category: 'Dealer',
          partyId: 'DLR-101',
          partyName: 'अमित बेगराई (बिलासपुर डीलर)',
          type: 'Paid',
          amount: 1000,
          date: '2026-12-09',
          mode: 'UPI',
          note: 'कमीशन एडवांस भुगतान'
        }
      ],
      helpRequests: [
        {
          id: 'HLP-1',
          name: 'विकास ठाकुर',
          mobile: '9826543210',
          type: 'Demo',
          city: 'कोरबा',
          message: 'कोरबा शहर में भी अगले माह ऑफलाइन वर्कशॉप आयोजित करें।',
          status: 'Pending',
          createdAt: '2026-12-10T14:30:00'
        }
      ],
      admins: [
        { id: 'ADM-1', name: 'मुख्य एडमिन (SD ALBUM)', userId: 'admin', password: 'admin123', role: 'Admin', city: 'Bilaspur' },
        { id: 'ADM-2', name: 'वर्कशॉप इंचार्ज', userId: 'ADMIN01', password: 'admin123', role: 'Admin', city: 'Bilaspur' }
      ],
      rolePermissions: getDefaultRolePermissions()
    };
  }

  let db = null;
  try {
    db = loadDB();
  } catch (e) {
    db = createDefaultData();
  }
  let session = loadSession();
  let currentView = 'dashboard';
  let wsListFilter = 'all';
  let wrSubTab = 'all';
  let currentSlideIdx = 0;
  let slideInterval = null;
  let slidePlaying = true;
  let activePassRegId = null;

  function loadDB() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (let i = 0; i < LEGACY_KEYS.length; i++) {
          const old = localStorage.getItem(LEGACY_KEYS[i]);
          if (old) {
            raw = old;
            break;
          }
        }
      }
    } catch (e) {
      raw = null;
    }

    if (!raw) {
      const def = createDefaultData();
      saveDB(def);
      return def;
    }

    try {
      const parsed = JSON.parse(raw);
      return migrateDB(parsed);
    } catch (e) {
      const def = createDefaultData();
      saveDB(def);
      return def;
    }
  }

  function migrateDB(parsed) {
    const def = createDefaultData();
    const out = Object.assign({}, def, parsed || {});
    out.settings = Object.assign({}, def.settings, out.settings || {});
    out.pricing = Object.assign({}, def.pricing, out.pricing || {});
    out.categories = Array.isArray(out.categories) && out.categories.length
      ? out.categories.filter(Boolean).map(c => Object.assign({
        enabled: true,
        allowDeveloper: true,
        allowDealer: true
      }, c))
      : def.categories;
    out.workshops = Array.isArray(out.workshops) ? out.workshops.filter(Boolean).map(w => Object.assign({
      categoryId: w.mode === 'Online' ? 'CAT-ONLINE' : 'CAT-OFFLINE',
      organizerType: 'Developer',
      organizerName: 'ANSH COLOR LAB',
      contactNo: out.settings.whatsappNumber || '9111999801',
      duration: w.mode === 'Online' ? 'एक घंटा' : '4 घंटे',
      lat: 22.0797,
      lng: 82.1409,
      radiusMeters: 250,
      status: 'Active'
    }, w)) : def.workshops;
    out.registrations = Array.isArray(out.registrations) ? out.registrations.filter(Boolean) : def.registrations;
    out.expenseHeads = Array.isArray(out.expenseHeads) ? out.expenseHeads.filter(Boolean) : def.expenseHeads;
    out.expenses = Array.isArray(out.expenses) ? out.expenses.filter(Boolean) : def.expenses;
    out.dealers = Array.isArray(out.dealers) ? out.dealers.filter(Boolean) : def.dealers;
    out.partners = Array.isArray(out.partners) ? out.partners.filter(Boolean) : def.partners;
    out.staff = Array.isArray(out.staff) ? out.staff.filter(Boolean) : def.staff;
    out.staffPayments = Array.isArray(out.staffPayments) ? out.staffPayments.filter(Boolean) : def.staffPayments;
    out.ledger = Array.isArray(out.ledger) ? out.ledger.filter(Boolean) : def.ledger;
    out.helpRequests = Array.isArray(out.helpRequests) ? out.helpRequests.filter(Boolean) : def.helpRequests;
    out.admins = Array.isArray(out.admins) && out.admins.length
      ? out.admins.filter(Boolean).map(a => Object.assign({}, a, {
        userId: String(a.userId || a.username || 'admin'),
        password: String(a.password || a.pass || 'admin123')
      }))
      : def.admins;

    // Ensure default admin/admin123 works even on previously saved localStorage data
    const hasLowerAdmin = out.admins.some(a => String(a.userId || '').toLowerCase() === 'admin');
    if (!hasLowerAdmin) {
      out.admins.unshift({ id: 'ADM-1', name: 'मुख्य एडमिन (SD ALBUM)', userId: 'admin', password: 'admin123', role: 'Admin', city: 'Bilaspur' });
    } else {
      out.admins = out.admins.map(a =>
        String(a.userId || '').toLowerCase() === 'admin' && a.password === '1234'
          ? Object.assign({}, a, { userId: 'admin', password: 'admin123' })
          : a
      );
    }

    const defPerms = getDefaultRolePermissions();
    const curPerms = out.rolePermissions || {};
    out.rolePermissions = {
      'End User': Object.assign({}, defPerms['End User'], curPerms['End User'] || {}),
      Dealer: Object.assign({}, defPerms.Dealer, curPerms.Dealer || {}),
      Admin: Object.assign({}, defPerms.Admin, curPerms.Admin || {})
    };
    saveDB(out);
    return out;
  }

  function saveDB(target) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(target || db));
    } catch (e) {
      // Ignore storage quota exceptions
    }
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(nextSession) {
    session = nextSession;
    try {
      if (nextSession) localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {
      // Ignore
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function esc(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtMoney(num) {
    const n = Math.round(Number(num) || 0);
    return '₹' + n.toLocaleString('en-IN');
  }

  function fmtDateIN(isoDate) {
    if (!isoDate) return '-';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return parts[2] + '-' + parts[1] + '-' + parts[0];
  }

  function getHindiDayName(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    return HINDI_DAYS[d.getDay()] || '';
  }

  function showToast(msg, durationMs) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.classList.add('hidden');
    }, durationMs || 3400);
  }

  function gen4DigitPin() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function nextId(prefix, arr) {
    let maxN = 100;
    (arr || []).forEach(item => {
      const m = String(item.id || '').match(/(\d+)$/);
      if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
    });
    return prefix + '-' + (maxN + 1);
  }

  function modeHindi(mode) {
    return mode === 'Online' ? 'रेगुलर क्लास (ऑनलाइन)' : 'वर्कशॉप (ऑफलाइन)';
  }

  function orgHindi(type) {
    return type === 'Dealer' ? 'डीलर / इंचार्ज' : 'डेवलपर (SD ALBUM)';
  }

  function statusBadge(reg) {
    if (reg.purchased) return '<span class="badge badge-green">✔ सॉफ्टवेयर खरीदा</span>';
    if (reg.status === 'Attended') return '<span class="badge badge-green">✔ उपस्थित (Present)</span>';
    if (reg.status === 'Absent') return '<span class="badge badge-red">✖ अनुपस्थित (Absent)</span>';
    if (reg.status === 'Rescheduled') return '<span class="badge badge-amber">↻ री-शेड्यूल (Rescheduled)</span>';
    return '<span class="badge badge-blue">पंजीकृत (Registered)</span>';
  }

  function numberToEnglishWords(num) {
    const n = Math.round(Math.max(0, Number(num) || 0));
    if (n === 0) return 'Zero Rs. Only';
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function twoDigit(v) {
      if (v < 20) return ones[v];
      return tens[Math.floor(v / 10)] + (v % 10 ? ' ' + ones[v % 10] : '');
    }
    function threeDigit(v) {
      const h = Math.floor(v / 100);
      const rem = v % 100;
      return (h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigit(rem) : '');
    }
    const parts = [];
    const crore = Math.floor(n / 10000000);
    const lakh = Math.floor((n % 10000000) / 100000);
    const thousand = Math.floor((n % 100000) / 1000);
    const rest = n % 1000;
    if (crore) parts.push(twoDigit(crore) + ' Crore');
    if (lakh) parts.push(twoDigit(lakh) + ' Lakh');
    if (thousand) parts.push(twoDigit(thousand) + ' Thousand');
    if (rest) parts.push(threeDigit(rest));
    return parts.join(' ').trim() + ' Rs. Only';
  }

  function isWsOpen(w) {
    return !!(w && (w.status === 'Active' || w.status === 'Open'));
  }

  function getWorkshopCategory(ws) {
    const cats = db.categories || [];
    if (ws && ws.categoryId) {
      const exact = cats.find(c => c.id === ws.categoryId);
      if (exact) return exact;
    }
    return cats.find(c => ws && c.mode === ws.mode) || null;
  }

  function isModeEnabled(mode) {
    const cats = (db.categories || []).filter(c => c.mode === mode);
    return cats.some(c => c.enabled !== false);
  }

  function isWorkshopAllowedByCategory(ws) {
    const cat = getWorkshopCategory(ws);
    if (!cat) return true;
    if (cat.enabled === false) return false;
    return ws.organizerType === 'Dealer' ? cat.allowDealer !== false : cat.allowDeveloper !== false;
  }

  function computeOfferAdj(basePrice, type, val) {
    const v = Number(val) || 0;
    if (v <= 0 || basePrice <= 0) return 0;
    return type === 'flat' ? Math.min(basePrice, v) : Math.round((basePrice * v) / 100);
  }

  function formatOfferRate(type, val) {
    const v = Number(val) || 0;
    return type === 'flat' ? fmtMoney(v) : v + '%';
  }

  function getPricingCalc(pricingOverride, options) {
    const p = Object.assign({}, db.pricing || {}, pricingOverride || {});
    const opts = options || {};
    const applyOffer1 = opts.applyOffer1 !== undefined ? !!opts.applyOffer1 : !!p.offerEnabled;
    const bonusChoice = opts.bonusChoice || 'none';

    const mrp = Number(p.mrp) || 0;
    const discountName = (p.discountName || 'सामान्य डिस्काउंट').trim();
    const discountBadge = (p.discountBadge !== undefined ? p.discountBadge : '').trim();
    const discPct = Number(p.discountPct) || 0;
    const discAmt = Math.round((mrp * discPct) / 100);
    const afterDisc = Math.max(0, mrp - discAmt);

    const offerEnabled = !!p.offerEnabled;
    const offerTitle = p.offerTitle || 'अतिरिक्त छूट';
    const offerExtraType = p.offerExtraType || 'flat';
    const offerExtraValue = Number(p.offerExtraValue) || 0;
    const extraAmt = applyOffer1 && offerEnabled ? computeOfferAdj(afterDisc, offerExtraType, offerExtraValue) : 0;
    const workshopFinal = Math.max(0, afterDisc - extraAmt);

    const offerEarlyEnabled = !!p.offerEarlyEnabled;
    const offerEarlyTitle = p.offerEarlyTitle || 'फर्स्ट हॉल एंट्री / अर्ली अटेंडेंस ऑफर';
    const offerEarlyCount = Math.max(1, Number(p.offerEarlyCount) || 1);
    const offerEarlyType = p.offerEarlyType || 'flat';
    const offerEarlyValue = Number(p.offerEarlyValue) || 0;
    const earlyAmt = offerEarlyEnabled ? computeOfferAdj(workshopFinal, offerEarlyType, offerEarlyValue) : 0;
    const afterEarly = Math.max(0, workshopFinal - earlyAmt);

    const offerFirstBookEnabled = !!p.offerFirstBookEnabled;
    const offerFirstBookTitle = p.offerFirstBookTitle || 'फर्स्ट बुकिंग स्पेशल ऑफर';
    const offerFirstBookCount = Math.max(1, Number(p.offerFirstBookCount) || 1);
    const offerFirstBookType = p.offerFirstBookType || 'flat';
    const offerFirstBookValue = Number(p.offerFirstBookValue) || 0;
    const firstBookAmt = offerFirstBookEnabled ? computeOfferAdj(workshopFinal, offerFirstBookType, offerFirstBookValue) : 0;
    const afterFirstBook = Math.max(0, workshopFinal - firstBookAmt);

    const offer4Enabled = p.offer4Enabled !== undefined ? !!p.offer4Enabled : true;
    const offer4Title = (p.offer4Title || '').trim();

    const offer5Enabled = !!p.offer5Enabled;
    const offer5Title = (p.offer5Title || '').trim();
    const offer5Type = p.offer5Type || 'none';
    const offer5Value = Number(p.offer5Value) || 0;
    const offer5Amt =
      offer5Enabled && offer5Type !== 'none' && offer5Value > 0
        ? computeOfferAdj(workshopFinal, offer5Type, offer5Value)
        : 0;

    let chosenBonusAmt = 0;
    let chosenBonusLabel = '';
    if (bonusChoice === 'early_entry' && offerEarlyEnabled) {
      chosenBonusAmt = earlyAmt;
      chosenBonusLabel = offerEarlyTitle + ' (' + formatOfferRate(offerEarlyType, offerEarlyValue) + ')';
    } else if (bonusChoice === 'first_booking' && offerFirstBookEnabled) {
      chosenBonusAmt = firstBookAmt;
      chosenBonusLabel = offerFirstBookTitle + ' (' + formatOfferRate(offerFirstBookType, offerFirstBookValue) + ')';
    }

    const displayBonusAmt = offerEarlyEnabled ? earlyAmt : offerFirstBookEnabled ? firstBookAmt : 0;
    const sheetNetWithOneBonus = Math.max(0, workshopFinal - displayBonusAmt - offer5Amt);
    const finalPrice = Math.max(0, workshopFinal - chosenBonusAmt - offer5Amt);

    return {
      mrp,
      discountName,
      discountBadge,
      discPct,
      discAmt,
      afterDisc,
      offerEnabled,
      offerTitle,
      offerExtraType,
      offerExtraValue,
      extraAmt,
      workshopFinal,
      offerEarlyEnabled,
      offerEarlyTitle,
      offerEarlyCount,
      offerEarlyType,
      offerEarlyValue,
      earlyAmt,
      afterEarly,
      offerFirstBookEnabled,
      offerFirstBookTitle,
      offerFirstBookCount,
      offerFirstBookType,
      offerFirstBookValue,
      firstBookAmt,
      afterFirstBook,
      offer4Enabled,
      offer4Title,
      offer5Enabled,
      offer5Title,
      offer5Type,
      offer5Value,
      offer5Amt,
      displayBonusAmt,
      sheetNetWithOneBonus,
      bonusChoice,
      chosenBonusAmt,
      chosenBonusLabel,
      finalPrice,
      offerNote: p.offerNote || ''
    };
  }

  function getParticipantOfferEligibility(reg) {
    const calc = getPricingCalc();
    if (!reg) {
      return {
        entryRank: 0,
        bookingRank: 1,
        earlyEligible: false,
        firstBookEligible: false,
        bothEligible: false,
        recommendedBonus: 'none',
        note: ''
      };
    }
    const attendedInWs = db.registrations
      .filter(r => r.workshopId === reg.workshopId && r.status === 'Attended')
      .slice()
      .sort((a, b) => String(a.checkinAt || a.createdAt || '').localeCompare(String(b.checkinAt || b.createdAt || '')));
    const entryIdx = attendedInWs.findIndex(r => r.id === reg.id);
    const entryRank = entryIdx >= 0 ? entryIdx + 1 : 0;

    const soldInWs = db.registrations.filter(r => r.workshopId === reg.workshopId && r.purchased && r.id !== reg.id).length;
    const bookingRank = soldInWs + 1;

    const earlyEligible = calc.offerEarlyEnabled && entryRank > 0 && entryRank <= calc.offerEarlyCount;
    const firstBookEligible = calc.offerFirstBookEnabled && bookingRank <= calc.offerFirstBookCount;
    const bothEligible = earlyEligible && firstBookEligible;

    // Mutual exclusion rule: only ONE of Offer 2 or Offer 3 applies (never both).
    let recommendedBonus = 'none';
    if (earlyEligible) recommendedBonus = 'early_entry';
    else if (firstBookEligible) recommendedBonus = 'first_booking';

    let note = '';
    if (bothEligible) {
      note = `पात्रता जांच: यह क्लाइंट फर्स्ट एंट्री (रैंक #${entryRank}) और फर्स्ट बुकिंग (#${bookingRank}) दोनों में पात्र है। नियम अनुसार दोनों में से केवल एक ही बोनस (फर्स्ट एंट्री बोनस) लागू होगा।`;
    } else if (earlyEligible) {
      note = `पात्रता जांच: हॉल एंट्री रैंक #${entryRank} (शुरुआती ${calc.offerEarlyCount} में) — ऑफर 2 पात्र।`;
    } else if (firstBookEligible) {
      note = `पात्रता जांच: वर्कशॉप सॉफ्टवेयर बुकिंग #${bookingRank} (शुरुआती ${calc.offerFirstBookCount} में) — ऑफर 3 पात्र।`;
    }

    return { entryRank, bookingRank, earlyEligible, firstBookEligible, bothEligible, recommendedBonus, note };
  }

  function getBookedCount(wsId) {
    return db.registrations.filter(r => r.workshopId === wsId).length;
  }

  function getWorkshopById(wsId) {
    return db.workshops.find(w => w.id === wsId) || null;
  }

  function sortedWorkshops(list) {
    return (list || []).slice().sort((a, b) => {
      const cmpD = String(a.date || '').localeCompare(String(b.date || ''));
      if (cmpD !== 0) return cmpD;
      return String(a.time || '').localeCompare(String(b.time || ''));
    });
  }

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = d => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /* ==========================================================================
     PERMISSIONS & SESSION THEME
     ========================================================================== */
  function hasPermission(permKey) {
    if (!permKey || permKey === 'public') return true;
    if (!session) {
      const guestAllowed = [
        'view_dashboard',
        'view_software',
        'view_workshops',
        'view_registration',
        'view_help',
        'view_attendance',
        'view_user'
      ];
      return guestAllowed.includes(permKey);
    }
    const roleMap = (db.rolePermissions && db.rolePermissions[session.role]) || {};
    if (session.role === 'Admin' && permKey in roleMap === false) return true;
    return !!roleMap[permKey];
  }

  function applyThemeAndPermissions() {
    document.body.classList.remove(...ROLE_THEME_CLASSES);
    let themeCls = 'theme-guest';
    let roleTitle = 'मेहमान मोड (Guest)';
    let welcomeLine = 'खुला क्लाइंट एक्सेस';
    let headerPill = 'मोड: खुला क्लाइंट';
    let mobBadge = 'Guest';

    if (session) {
      if (session.role === 'Admin') {
        themeCls = 'theme-admin';
        roleTitle = 'एडमिन (Admin)';
        welcomeLine = session.name || session.userId;
        headerPill = 'लॉगिन: ' + (session.name || session.userId) + ' (Admin)';
        mobBadge = 'Admin';
      } else if (session.role === 'Dealer') {
        themeCls = 'theme-dealer';
        roleTitle = 'डीलर (Dealer)';
        welcomeLine = session.name || session.userId;
        headerPill = 'डीलर: ' + (session.name || session.userId);
        mobBadge = 'Dealer';
      } else {
        themeCls = 'theme-enduser';
        roleTitle = 'मेंबर (End User)';
        welcomeLine = session.name || session.userId;
        headerPill = 'यूज़र: ' + (session.name || session.userId);
        mobBadge = 'User';
      }
    }
    document.body.classList.add(themeCls);

    if ($('sidebarRoleTitle')) $('sidebarRoleTitle').textContent = roleTitle;
    if ($('sidebarUserWelcome')) $('sidebarUserWelcome').textContent = welcomeLine;
    if ($('headerModeChip')) $('headerModeChip').textContent = roleTitle;
    if ($('headerLoggedUserPill')) $('headerLoggedUserPill').textContent = headerPill;
    if ($('mobileSessionBadge')) $('mobileSessionBadge').textContent = mobBadge;

    if ($('sidebarTopAuthBtn')) $('sidebarTopAuthBtn').textContent = session ? 'स्विच / पोर्टल' : 'LOGIN';
    if ($('headerAuthBtn')) $('headerAuthBtn').textContent = session ? 'लॉगआउट' : 'लॉगिन करें';
    if ($('sidebarBottomLogoutBtn')) {
      $('sidebarBottomLogoutBtn').classList.toggle('hidden', !session);
    }

    // Apply sidebar permissions visibility
    document.querySelectorAll('.sidebar [data-view]').forEach(btn => {
      const view = btn.getAttribute('data-view');
      const perm = VIEW_PERM_MAP[view];
      const allowed = hasPermission(perm);
      btn.classList.toggle('hidden', !allowed);
    });

    // Hide entire sidebar accordion groups if all sub-items are hidden
    document.querySelectorAll('.sidebar .nav-group').forEach(grp => {
      const visibleItems = grp.querySelectorAll('[data-view]:not(.hidden)');
      grp.classList.toggle('hidden', visibleItems.length === 0);
    });

    // Portal sub-card permissions
    if ($('euPassModuleCard')) $('euPassModuleCard').classList.toggle('hidden', !hasPermission('eu_view_pass'));
    if ($('euSoftwareModuleCard')) $('euSoftwareModuleCard').classList.toggle('hidden', !hasPermission('eu_view_software'));
    if ($('euChangePinForm')) $('euChangePinForm').closest('.theme-card')?.classList.toggle('hidden', !hasPermission('eu_change_pin'));

    if ($('dlrSalesModuleCard')) $('dlrSalesModuleCard').classList.toggle('hidden', !hasPermission('dlr_view_sales'));
    if ($('dlrLedgerModuleCard')) $('dlrLedgerModuleCard').classList.toggle('hidden', !hasPermission('dlr_view_ledger'));
    if ($('dlrChangePassForm')) $('dlrChangePassForm').closest('.theme-card')?.classList.toggle('hidden', !hasPermission('dlr_change_pass'));
  }

  /* ==========================================================================
     NAVIGATION & ROUTING
     ========================================================================== */
  function closeMobileSidebar() {
    $('sidebar')?.classList.remove('open');
    $('sidebarBackdrop')?.classList.add('hidden');
  }

  function navigateTo(viewName, skipHashUpdate) {
    let target = viewName || 'dashboard';
    const perm = VIEW_PERM_MAP[target];
    if (perm && !hasPermission(perm)) {
      if (!session) {
        target = 'login';
        showToast('इस सेक्शन को देखने के लिए कृपया लॉगिन करें।');
      } else {
        showToast('आपके रोल (' + session.role + ') के लिए यह अनुमति बंद है।');
        target = 'dashboard';
      }
    }

    const section = $('view-' + target);
    if (!section) target = 'dashboard';
    currentView = target;

    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    $('view-' + target)?.classList.add('active');

    document.querySelectorAll('.sidebar [data-view]').forEach(btn => {
      const match = btn.getAttribute('data-view') === target;
      btn.classList.toggle('active', match);
      if (match) {
        const parentGroup = btn.closest('.nav-group');
        if (parentGroup) parentGroup.classList.remove('collapsed');
      }
    });

    if (!skipHashUpdate) {
      try {
        window.location.hash = '#' + target;
      } catch (e) {
        // Ignore
      }
    }

    closeMobileSidebar();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCurrentView() {
    switch (currentView) {
      case 'dashboard':
        renderDashboardView();
        break;
      case 'software':
        renderSoftwareView();
        break;
      case 'workshops':
        renderWorkshopsView();
        break;
      case 'registration':
        syncRegistrationView();
        break;
      case 'help':
        renderHelpView();
        break;
      case 'attendance':
        renderAttendanceView();
        break;
      case 'tx-sale':
        renderTxSaleView();
        break;
      case 'tx-received':
        renderTxReceivedView();
        break;
      case 'tx-expense':
        renderTxExpenseView();
        break;
      case 'tx-staff':
        renderTxStaffView();
        break;
      case 'm-category':
        renderAdminCategoryView();
        break;
      case 'm-workshop':
        renderAdminWorkshopsView();
        break;
      case 'm-exphead':
        renderAdminExpHeadView();
        break;
      case 'm-price':
        renderAdminPricingView();
        break;
      case 'm-dealer':
        renderAdminDealersView();
        break;
      case 'm-partner':
        renderAdminPartnersView();
        break;
      case 'm-staff':
        renderAdminStaffView();
        break;
      case 'm-admin':
        renderAdminUsersView();
        break;
      case 'm-permissions':
        renderPermissionsMatrix();
        break;
      case 'r-workshop':
        renderWorkshopReportView();
        break;
      case 'r-staff':
        renderStaffReportView();
        break;
      case 'r-financial':
        renderFinancialReportView();
        break;
      case 'r-ledger':
        renderLedgerReportView();
        break;
      case 'r-credentials':
        renderCredentialsReportView();
        break;
      case 'user':
        renderUserPortalView();
        break;
      case 'backup':
        renderBackupSettingsView();
        break;
      case 'login':
        renderLoginView();
        break;
      default:
        break;
    }
  }

  /* ==========================================================================
     DASHBOARD & CAROUSEL & SOFTWARE PRICING
     ========================================================================== */
  function buildPricingHtml(calc, showHeading) {
    const withTitle = showHeading !== false;
    const bonusLines = [];
    if (calc.offerEarlyEnabled) {
      bonusLines.push(
        `<div><strong>ऑफर 2 — ${esc(calc.offerEarlyTitle)} (प्रथम ${calc.offerEarlyCount} सदस्य):</strong> ${esc(formatOfferRate(calc.offerEarlyType, calc.offerEarlyValue))} अतिरिक्त छूट</div>`
      );
    }
    if (calc.offerFirstBookEnabled) {
      bonusLines.push(
        `<div><strong>ऑफर 3 — ${esc(calc.offerFirstBookTitle)} (प्रथम ${calc.offerFirstBookCount} बुकिंग):</strong> ${esc(formatOfferRate(calc.offerFirstBookType, calc.offerFirstBookValue))} अतिरिक्त छूट →</div>`
      );
    }

    const bonusRightText =
      calc.offerEarlyEnabled && calc.offerFirstBookEnabled && calc.earlyAmt !== calc.firstBookAmt
        ? `${calc.earlyAmt} Rs. / ${calc.firstBookAmt} Rs.`
        : `${calc.displayBonusAmt} Rs.`;

    const bottomNotes = [];
    if (calc.offer4Enabled && calc.offer4Title) {
      bottomNotes.push(`<div class="ps-offer4-note"><strong>विशेष नोट (ऑफर 4):</strong> ${esc(calc.offer4Title)}</div>`);
    }
    if (calc.offer5Enabled && calc.offer5Title) {
      bottomNotes.push(
        `<div class="ps-offer5-note"><strong>ऑफर 5:</strong> ${esc(calc.offer5Title)}${calc.offer5Amt > 0 ? ' (अतिरिक्त छूट: ' + calc.offer5Amt + ' Rs.)' : ''}</div>`
      );
    }
    if (calc.offerNote) {
      bottomNotes.push(`<div class="muted-note">${esc(calc.offerNote)}</div>`);
    }

    return `
      <div class="price-sheet-box">
        ${withTitle ? '<h3 class="ps-main-title">सॉफ्टवेयर प्राइसिंग एवं वर्कशॉप स्पेशल ऑफर</h3>' : ''}

        <div class="ps-row">
          <div class="ps-label-strong">SOFTWARE MRP</div>
          <div class="ps-right-col">${Math.round(calc.mrp)} Rs.</div>
        </div>
        <div class="ps-row">
          <div class="ps-label-norm">
            ${esc(calc.discountName)} (${calc.discPct}%)
            ${calc.discountBadge ? `<span class="ps-tag-red">${esc(calc.discountBadge)}</span>` : ''}
          </div>
          <div class="ps-right-col"><span class="ps-save-red">बचत</span> ${Math.round(calc.discAmt)} Rs.</div>
        </div>
        <div class="ps-dash-line"></div>
        <div class="ps-row">
          <div class="ps-label-strong">TOTAL PRICE</div>
          <div class="ps-right-col">${Math.round(calc.afterDisc)} Rs.</div>
        </div>
        <div class="ps-words">(${esc(numberToEnglishWords(calc.afterDisc))})</div>

        ${calc.offerEnabled
        ? `
          <div class="ps-red-sep"></div>
          <h4 class="ps-subhead">वर्कशॉप डे स्पेशल ऑफर</h4>
          <div class="ps-row">
            <div class="ps-label-norm"><strong>ऑफर - 01</strong> ${esc(calc.offerTitle)}${calc.offerExtraType === 'percent' ? ' (' + calc.offerExtraValue + '%)' : ''} :</div>
            <div class="ps-right-col">${Math.round(calc.extraAmt)} Rs.</div>
          </div>
          ${bonusLines.length
          ? `
            <div class="ps-bonus-row">
              <div class="ps-bonus-list">
                ${bonusLines.join('')}
                <div class="ps-rule-box">नियम: ऑफर 2 और ऑफर 3 में से किसी एक ग्राहक को केवल एक ही बोनस दिया जाएगा, दोनों एक साथ नहीं।</div>
              </div>
              <div class="ps-right-col">${esc(bonusRightText)}</div>
            </div>
          `
          : ''
        }
          ${calc.offer5Enabled && calc.offer5Amt > 0
          ? `
            <div class="ps-row mt-8">
              <div class="ps-label-norm"><strong>ऑफर - 05</strong> ${esc(calc.offer5Title || 'कस्टम ऑफर')}${calc.offer5Type === 'percent' ? ' (' + calc.offer5Value + '%)' : ''} :</div>
              <div class="ps-right-col">${Math.round(calc.offer5Amt)} Rs.</div>
            </div>
          `
          : ''
        }
          <div class="ps-dash-line"></div>
          <div class="ps-row">
            <div class="ps-label-strong">वर्कशॉप फाइनल प्राइस</div>
            <div class="ps-right-col">${Math.round(calc.sheetNetWithOneBonus)} Rs.</div>
          </div>
          <div class="ps-words">(${esc(numberToEnglishWords(calc.sheetNetWithOneBonus))})</div>
        `
        : ''
      }

        ${bottomNotes.length ? `<div class="ps-bottom-notes">${bottomNotes.join('')}</div>` : ''}
      </div>
    `;
  }

  function showSlide(idx) {
    const panels = document.querySelectorAll('.carousel-slide[data-slide-panel]');
    if (!panels.length) return;
    currentSlideIdx = ((idx % panels.length) + panels.length) % panels.length;
    panels.forEach(p => {
      p.classList.toggle('active', Number(p.getAttribute('data-slide-panel')) === currentSlideIdx);
    });
    document.querySelectorAll('#dashSlideTabs .slide-tab-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-slide')) === currentSlideIdx);
    });
  }

  function startCarouselTimer() {
    clearInterval(slideInterval);
    if (!slidePlaying) return;
    slideInterval = setInterval(() => {
      if (currentView === 'dashboard') {
        showSlide(currentSlideIdx + 1);
      }
    }, 5000);
  }

  function renderScheduleRowHtml(ws) {
    const booked = getBookedCount(ws.id);
    const rem = Math.max(0, (Number(ws.capacity) || 0) - booked);
    const closed = !isWsOpen(ws) || rem <= 0;
    return `
      <div class="schedule-row">
        <div class="sch-date-col">
          <div>${esc(getHindiDayName(ws.date))} ${esc(fmtDateIN(ws.date))}</div>
          <div class="muted-note">${esc(ws.time)}</div>
        </div>
        <div class="sch-city-col">
          <div>${esc(ws.city)}</div>
          <div class="muted-note">${esc(ws.duration || '-')}</div>
        </div>
        <div class="sch-venue-col">
          <div><strong>${esc(ws.title)}</strong></div>
          <div class="muted-note">${esc(ws.venue)}</div>
        </div>
        <div class="sch-org-col">
          <div><strong>${esc(orgHindi(ws.organizerType))}</strong></div>
          <div>${esc(ws.organizerName)}</div>
          <div class="muted-note">संपर्क: ${esc(ws.contactNo)} | सीट: ${rem}/${ws.capacity}</div>
        </div>
        <div>
          <button type="button" class="btn-register-pink" data-select-ws="${esc(ws.id)}" ${closed ? 'disabled' : ''}>
            ${closed ? 'बंद / फुल' : 'प्रवेश निःशुल्क<br>रजिस्ट्रेशन करें →'}
          </button>
        </div>
      </div>
    `;
  }

  function renderDashboardView() {
    const calc = getPricingCalc();
    if ($('dashSlidePricingBody')) $('dashSlidePricingBody').innerHTML = buildPricingHtml(calc, false);

    const onlineEnabled = isModeEnabled('Online');
    const offlineEnabled = isModeEnabled('Offline');
    const onlineList = sortedWorkshops(db.workshops.filter(w => w.mode === 'Online' && isWsOpen(w) && isWorkshopAllowedByCategory(w)));
    const offlineList = sortedWorkshops(db.workshops.filter(w => w.mode === 'Offline' && isWsOpen(w) && isWorkshopAllowedByCategory(w)));

    if ($('dashRegularClassRows')) {
      $('dashRegularClassRows').innerHTML = !onlineEnabled
        ? '<p class="muted-note">रेगुलर क्लास (ऑनलाइन) श्रेणी अभी एडमिन द्वारा बंद (OFF) की गई है।</p>'
        : onlineList.length
          ? onlineList.map(renderScheduleRowHtml).join('')
          : '<p class="muted-note">अभी कोई सक्रिय ऑनलाइन रेगुलर क्लास उपलब्ध नहीं है।</p>';
    }
    if ($('dashOfflineWorkshopRows')) {
      $('dashOfflineWorkshopRows').innerHTML = !offlineEnabled
        ? '<p class="muted-note">वर्कशॉप (ऑफलाइन हॉल) श्रेणी अभी एडमिन द्वारा बंद (OFF) की गई है।</p>'
        : offlineList.length
          ? offlineList.map(renderScheduleRowHtml).join('')
          : '<p class="muted-note">अभी कोई आगामी ऑफलाइन वर्कशॉप उपलब्ध नहीं है।</p>';
    }
  }

  function renderSoftwareView() {
    const calc = getPricingCalc();
    if ($('swOfferBadge')) {
      $('swOfferBadge').textContent = calc.offerEnabled ? calc.offerTitle + ' सक्रिय' : 'स्टैंडर्ड प्राइस';
    }
    if ($('swPricingBody')) $('swPricingBody').innerHTML = buildPricingHtml(calc);
  }

  /* ==========================================================================
     WORKSHOPS STRIP LIST (#view-workshops - Date-Sorted Full-Width Rows)
     ========================================================================== */
  function renderWorkshopsView() {
    const citySel = $('wsCityFilter');
    const cities = Array.from(new Set(db.workshops.map(w => w.city).filter(Boolean)));
    if (citySel) {
      const prev = citySel.value || 'all';
      citySel.innerHTML =
        '<option value="all">सभी शहर</option>' +
        cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      if (cities.includes(prev) || prev === 'all') citySel.value = prev;
    }

    const orgSel = $('wsOrganizerFilter');
    const chosenOrg = orgSel ? orgSel.value : 'all';
    const chosenCity = citySel ? citySel.value : 'all';
    let list = sortedWorkshops(db.workshops).filter(w => isWorkshopAllowedByCategory(w));
    if (wsListFilter !== 'all') list = list.filter(w => w.mode === wsListFilter);
    if (chosenOrg !== 'all') list = list.filter(w => w.organizerType === chosenOrg);
    if (chosenCity !== 'all') list = list.filter(w => w.city === chosenCity);

    const wrap = $('workshopsGrid');
    if (!wrap) return;
    if (!list.length) {
      wrap.innerHTML = '<div class="theme-card"><p class="muted-note">चयनित फिल्टर में कोई क्लास या वर्कशॉप उपलब्ध नहीं है।</p></div>';
      return;
    }

    wrap.innerHTML = list
      .map(ws => {
        const isOffline = ws.mode === 'Offline';
        const booked = getBookedCount(ws.id);
        const rem = Math.max(0, (Number(ws.capacity) || 0) - booked);
        const closed = !isWsOpen(ws) || rem <= 0;
        const badgeCls = isOffline ? 'badge-pink' : 'badge-blue';
        return `
          <div class="ws-strip-row ${isOffline ? 'is-offline' : ''}">
            <div class="ws-strip-date">
              <div>${esc(getHindiDayName(ws.date))} · ${esc(fmtDateIN(ws.date))}</div>
              <div class="muted-note">${esc(ws.time)} (${esc(ws.duration || '-')})</div>
            </div>
            <div class="ws-strip-city">
              <div><span class="badge ${badgeCls}">${esc(modeHindi(ws.mode))}</span></div>
              <div style="margin-top:4px;">${esc(ws.city)}</div>
            </div>
            <div class="ws-strip-details">
              <div><strong>${esc(ws.title)}</strong></div>
              <div class="muted-note">स्थान: ${esc(ws.venue)}</div>
              <div class="muted-note">आयोजक (${esc(orgHindi(ws.organizerType))}): <strong>${esc(ws.organizerName)}</strong> · संपर्क: ${esc(ws.contactNo)}</div>
            </div>
            <div class="ws-strip-seats">
              <div>सीट उपलब्ध: <strong>${rem} / ${ws.capacity}</strong></div>
              <div class="muted-note">${isWsOpen(ws) ? (rem > 0 ? 'खुला (निःशुल्क)' : 'सीट फुल') : esc(ws.status)}</div>
            </div>
            <div>
              <button type="button" class="btn ${closed ? 'btn-outline-blue' : 'btn-primary'} btn-block" data-select-ws="${esc(ws.id)}" ${closed ? 'disabled' : ''}>
                ${closed ? 'सीट उपलब्ध नहीं' : 'निःशुल्क रजिस्ट्रेशन →'}
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  /* ==========================================================================
     ONLINE REGISTRATION VIEW & DEDUP / AUTO-PIN / EMAIL
     ========================================================================== */
  function findRegByMobile(mobile) {
    const clean = String(mobile || '').trim();
    if (!clean) return null;
    return db.registrations.find(r => String(r.mobile || '').trim() === clean) || null;
  }

  function validateMobileLive() {
    const inp = $('regMobile');
    const warn = $('regMobileDupWarn');
    const uidInp = $('regUserIdDisplay');
    if (!inp) return false;
    const val = inp.value.replace(/\D/g, '').slice(0, 10);
    if (inp.value !== val) inp.value = val;
    if (uidInp) uidInp.value = val || 'मोबाइल नंबर ही User ID होगा';

    const isDup = val.length === 10 && !!findRegByMobile(val);
    inp.classList.toggle('input-error', isDup);
    if (warn) {
      if (isDup) {
        warn.textContent = '⚠️ चेतावनी (CAUTION): यह मोबाइल नंबर पहले से रजिस्टर्ड है! कृपया दूसरे नंबर का उपयोग करें।';
        warn.classList.remove('hidden');
      } else {
        warn.textContent = '';
        warn.classList.add('hidden');
      }
    }
    return isDup;
  }

  function syncRegistrationView(preselectWs) {
    const pinInp = $('regAutoPinPreview');
    if (pinInp && (!pinInp.value || !/^\d{4}$/.test(pinInp.value.trim()))) {
      pinInp.value = gen4DigitPin();
    }
    syncRegistrationDropdowns(preselectWs || null);
    validateMobileLive();
    renderLastSuccessCreds();
  }

  function syncRegistrationDropdowns(preselectWs) {
    const modeEl = $('regMode');
    const cityEl = $('regWorkshopCity');
    const dateEl = $('regDate');
    const timeEl = $('regTime');
    if (!modeEl || !cityEl || !dateEl || !timeEl) return;

    const modeOpts = [];
    if (isModeEnabled('Online')) modeOpts.push('<option value="Online">रेगुलर क्लास (ऑनलाइन)</option>');
    if (isModeEnabled('Offline')) modeOpts.push('<option value="Offline">वर्कशॉप (ऑफलाइन हॉल)</option>');
    if (!modeOpts.length) modeOpts.push('<option value="">कोई कैटेगरी अभी चालू नहीं है</option>');
    const prevMode = modeEl.value;
    modeEl.innerHTML = modeOpts.join('');

    if (preselectWs && isWorkshopAllowedByCategory(preselectWs)) {
      modeEl.value = preselectWs.mode;
    } else if (prevMode && Array.from(modeEl.options).some(o => o.value === prevMode)) {
      modeEl.value = prevMode;
    }
    const mode = modeEl.value || '';
    const activeByMode = sortedWorkshops(db.workshops.filter(w => w.mode === mode && isWsOpen(w) && isWorkshopAllowedByCategory(w)));
    const cities = Array.from(new Set(activeByMode.map(w => w.city)));

    const prevCity = preselectWs ? preselectWs.city : cityEl.value;
    cityEl.innerHTML = cities.length
      ? cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')
      : '<option value="">कोई शहर उपलब्ध नहीं</option>';
    if (cities.includes(prevCity)) cityEl.value = prevCity;

    const selCity = cityEl.value;
    const byCity = activeByMode.filter(w => w.city === selCity);
    const dates = Array.from(new Set(byCity.map(w => w.date)));

    const prevDate = preselectWs ? preselectWs.date : dateEl.value;
    dateEl.innerHTML = dates.length
      ? dates.map(d => `<option value="${esc(d)}">${esc(fmtDateIN(d))} (${esc(getHindiDayName(d))})</option>`).join('')
      : '<option value="">कोई दिनांक नहीं</option>';
    if (dates.includes(prevDate)) dateEl.value = prevDate;

    const selDate = dateEl.value;
    const byDate = byCity.filter(w => w.date === selDate);
    timeEl.innerHTML = byDate.length
      ? byDate.map(w => `<option value="${esc(w.id)}">${esc(w.time)} — ${esc(w.title)}</option>`).join('')
      : '<option value="">कोई समय उपलब्ध नहीं</option>';
    if (preselectWs && byDate.some(w => w.id === preselectWs.id)) {
      timeEl.value = preselectWs.id;
    }

    updateSelectedWorkshopSummary();
  }

  function updateSelectedWorkshopSummary() {
    const sumEl = $('selectedWorkshopSummary');
    const wsId = $('regTime')?.value;
    if (!sumEl) return;
    const ws = getWorkshopById(wsId);
    if (!ws) {
      sumEl.textContent = 'कृपया ऊपर से क्लास/वर्कशॉप चुनें।';
      return;
    }
    const booked = getBookedCount(ws.id);
    const rem = Math.max(0, (Number(ws.capacity) || 0) - booked);
    sumEl.innerHTML = `
      <strong>${esc(modeHindi(ws.mode))} — ${esc(ws.title)}</strong><br>
      दिनांक: ${esc(fmtDateIN(ws.date))} (${esc(getHindiDayName(ws.date))}) · समय: ${esc(ws.time)} (${esc(ws.duration || '-')})<br>
      स्थान: ${esc(ws.venue)}, ${esc(ws.city)}<br>
      आयोजक (${esc(orgHindi(ws.organizerType))}): ${esc(ws.organizerName)} (${esc(ws.contactNo)}) · शेष सीटें: <strong>${rem}/${ws.capacity}</strong>
    `;
  }

  function sendAppsScriptEmail(payload) {
    const url = (db.settings && db.settings.emailScriptUrl || '').trim();
    if (!url || !payload.email) return Promise.resolve({ sent: false, reason: 'no_url_or_email' });
    return fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(() => ({ sent: true }))
      .catch(() => ({ sent: false, reason: 'network_error' }));
  }

  function handleRegistrationSubmit(e) {
    e.preventDefault();
    const name = ($('regName')?.value || '').trim();
    const mobile = ($('regMobile')?.value || '').replace(/\D/g, '');
    const clientCity = ($('regClientCity')?.value || '').trim();
    const email = ($('regEmail')?.value || '').trim();
    const studio = ($('regStudio')?.value || '').trim();
    const pinRaw = ($('regAutoPinPreview')?.value || '').replace(/\D/g, '');
    const wsId = $('regTime')?.value;

    if (!name || mobile.length !== 10 || !clientCity) {
      showToast('कृपया नाम, 10 अंकों का मोबाइल नंबर और आपका शहर सही से भरें।');
      return;
    }

    if (findRegByMobile(mobile)) {
      validateMobileLive();
      showToast('⚠️ चेतावनी: यह मोबाइल नंबर पहले से रजिस्टर्ड है! कृपया अन्य नंबर डालें।', 4500);
      $('regMobile')?.focus();
      return;
    }

    if (!/^\d{4}$/.test(pinRaw)) {
      showToast('पासवर्ड PIN ठीक 4 अंकों का होना चाहिए (उदा. 4829)।');
      $('regAutoPinPreview')?.focus();
      return;
    }

    const ws = getWorkshopById(wsId);
    if (!ws) {
      showToast('कृपया वैध क्लास या वर्कशॉप चुनें।');
      return;
    }
    const rem = Math.max(0, (Number(ws.capacity) || 0) - getBookedCount(ws.id));
    if (rem <= 0) {
      showToast('क्षमा करें, इस क्लास/वर्कशॉप में सीटें फुल हो चुकी हैं।');
      return;
    }

    const newReg = {
      id: nextId('REG', db.registrations),
      name,
      mobile,
      clientCity,
      email,
      studio,
      workshopId: ws.id,
      mode: ws.mode,
      city: ws.city,
      date: ws.date,
      time: ws.time,
      userId: mobile,
      pin: pinRaw,
      status: 'Registered',
      attendanceMethod: '',
      checkinAt: '',
      purchased: false,
      finalAmount: 0,
      payMode: '',
      dealerId: session && session.role === 'Dealer' ? session.id : '',
      commissionAmount: 0,
      licenseKey: '',
      rescheduledFrom: '',
      note: '',
      createdAt: new Date().toISOString()
    };

    db.registrations.push(newReg);
    saveDB();
    activePassRegId = newReg.id;

    if (email && db.settings.sendWelcomeEmail && db.settings.emailScriptUrl) {
      sendAppsScriptEmail({
        type: 'welcome',
        email,
        name: newReg.name,
        userId: newReg.userId,
        pin: newReg.pin,
        workshopTitle: ws.title,
        workshopDate: fmtDateIN(ws.date) + ' ' + ws.time,
        workshopVenue: ws.venue + ', ' + ws.city,
        companyName: db.settings.companySupportName
      });
    }

    $('clientRegistrationForm')?.reset();
    if ($('regAutoPinPreview')) $('regAutoPinPreview').value = gen4DigitPin();
    syncRegistrationView(ws);
    openPassModal(newReg.id);
    showToast('✔ रजिस्ट्रेशन सफल! आपका User ID व 4-अंक PIN तैयार है।');
  }

  function renderLastSuccessCreds() {
    const box = $('regLastSuccessCreds');
    if (!box) return;
    const reg = activePassRegId ? db.registrations.find(r => r.id === activePassRegId) : null;
    if (!reg) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    const ws = getWorkshopById(reg.workshopId);
    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="creds-success-head">✔ आपका रजिस्ट्रेशन सफलतापूर्वक कन्फर्म हो गया है!</div>
      <div class="creds-grid-mini">
        <div><strong>नाम:</strong> ${esc(reg.name)}</div>
        <div><strong>रजिस्ट्रेशन ID:</strong> ${esc(reg.id)}</div>
        <div><strong>यूज़र ID (मोबाइल):</strong> <span class="mono-pill">${esc(reg.userId)}</span></div>
        <div><strong>4-अंक पासवर्ड (PIN):</strong> <span class="mono-pill">${esc(reg.pin)}</span></div>
        <div><strong>कार्यक्रम:</strong> ${esc(ws ? ws.title : reg.city)}</div>
        <div><strong>दिनांक व समय:</strong> ${esc(fmtDateIN(reg.date))} · ${esc(reg.time)}</div>
      </div>
      <p class="muted-note mt-8">कृपया अपना यूज़र ID व PIN सुरक्षित रखें — लॉगिन करने व हॉल में उपस्थिति लगाने के लिए यही काम आएगा।</p>
      <div class="card-actions-row mt-8">
        <button type="button" class="btn btn-primary btn-sm" data-open-pass="${esc(reg.id)}">🎫 ई-पास कार्ड खोलें / प्रिंट करें</button>
      </div>
    `;
  }

  function openPassModal(regId) {
    const reg = db.registrations.find(r => r.id === regId);
    if (!reg) return;
    activePassRegId = reg.id;
    const ws = getWorkshopById(reg.workshopId);
    const body = $('passModalBody');
    if (body) {
      body.innerHTML = `
        <div class="epass-card">
          <div class="epass-title">AI POWER ALBUM — आधिकारिक एंट्री पास</div>
          <div class="epass-sub">${esc(db.settings.companySupportName)}</div>
          <hr>
          <p><strong>पास ID:</strong> ${esc(reg.id)} | <strong>स्थिति:</strong> ${statusBadge(reg)}</p>
          <p><strong>क्लाइंट नाम:</strong> ${esc(reg.name)} ${reg.studio ? '(' + esc(reg.studio) + ')' : ''}</p>
          <p><strong>यूज़र ID:</strong> <code>${esc(reg.userId)}</code> &nbsp; | &nbsp; <strong>PIN:</strong> <code>${esc(reg.pin)}</code></p>
          <p><strong>श्रेणी:</strong> ${esc(modeHindi(reg.mode))} — ${esc(ws ? ws.title : '')}</p>
          <p><strong>शहर / स्थान:</strong> ${esc(reg.city)} — ${esc(ws ? ws.venue : '')}</p>
          <p><strong>दिनांक व समय:</strong> ${esc(fmtDateIN(reg.date))} (${esc(getHindiDayName(reg.date))}) · ${esc(reg.time)}</p>
          <p><strong>इंचार्ज संपर्क:</strong> ${esc(ws ? ws.organizerName + ' (' + ws.contactNo + ')' : db.settings.whatsappNumber)}</p>
        </div>
      `;
    }
    $('passModal')?.classList.remove('hidden');
  }

  /* ==========================================================================
     HELP / REQUESTS & GEO-LOCATION ATTENDANCE
     ========================================================================== */
  function renderHelpView() {
    if ($('helpCompanyInfo')) {
      $('helpCompanyInfo').innerHTML = `
        <p><strong>कंपनी:</strong> ${esc(db.settings.companySupportName)}</p>
        <p><strong>सहायता मोबाइल / WhatsApp:</strong> +${esc(db.settings.whatsappNumber)}</p>
        <p><strong>सॉफ्टवेयर लिंक:</strong> <a href="${esc(db.settings.softwareUrl)}" target="_blank" rel="noopener">${esc(db.settings.softwareUrl)}</a></p>
      `;
    }
    const listWrap = $('helpRequestsListWrap');
    if (!listWrap) return;
    const isAdminOrDealer = session && (session.role === 'Admin' || session.role === 'Dealer');
    if (!isAdminOrDealer) {
      listWrap.innerHTML = '<p class="muted-note">आपका अनुरोध कंपनी सपोर्ट डेस्क को सेव हो जाता है। सूची केवल एडमिन/डीलर को दिखती है।</p>';
      return;
    }
    listWrap.innerHTML = db.helpRequests.length
      ? `<table class="data-table"><thead><tr><th>दिनांक</th><th>नाम / मोबाइल</th><th>प्रकार</th><th>शहर</th><th>विवरण</th><th>स्थिति</th></tr></thead><tbody>
          ${db.helpRequests
        .slice()
        .reverse()
        .map(h => `<tr>
              <td>${esc(fmtDateIN(String(h.createdAt).slice(0, 10)))}</td>
              <td><strong>${esc(h.name)}</strong><br><span class="muted-note">${esc(h.mobile)}</span></td>
              <td>${esc(h.type)}</td>
              <td>${esc(h.city || '-')}</td>
              <td>${esc(h.message)}</td>
              <td><button type="button" class="btn btn-sm btn-outline-blue" data-toggle-help="${esc(h.id)}">${esc(h.status)}</button></td>
            </tr>`).join('')}
        </tbody></table>`
      : '<p class="muted-note">अभी कोई सहायता अनुरोध दर्ज नहीं है।</p>';
  }

  function renderAttendanceView() {
    const canDesk = session && (session.role === 'Admin' || session.role === 'Dealer');
    if ($('attendanceAdminDeskCard')) {
      $('attendanceAdminDeskCard').classList.toggle('hidden', !canDesk);
    }
    if ($('geoSimulateBtn')) {
      $('geoSimulateBtn').classList.toggle('hidden', !(session && session.role === 'Admin'));
    }

    if (!canDesk) return;
    const sel = $('attWorkshopSelect');
    if (sel) {
      const prev = sel.value || 'all';
      sel.innerHTML =
        '<option value="all">सभी क्लास व वर्कशॉप</option>' +
        sortedWorkshops(db.workshops)
          .map(w => `<option value="${esc(w.id)}">${esc(fmtDateIN(w.date))} - ${esc(w.city)} (${esc(w.mode)})</option>`)
          .join('');
      sel.value = prev;
    }
    renderAttendanceTable();
  }

  function renderAttendanceTable() {
    const wrap = $('adminAttendanceTableWrap');
    if (!wrap) return;
    const wsFilter = $('attWorkshopSelect')?.value || 'all';
    const q = ($('attSearchInput')?.value || '').trim().toLowerCase();

    const rows = db.registrations.filter(r => {
      if (wsFilter !== 'all' && r.workshopId !== wsFilter) return false;
      if (q && !(r.name.toLowerCase().includes(q) || r.mobile.includes(q) || (r.city || '').toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });

    if (!rows.length) {
      wrap.innerHTML = '<p class="muted-note">कोई रजिस्ट्रेशन नहीं मिला।</p>';
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>क्लाइंट</th><th>क्लास / वर्कशॉप</th><th>स्थिति</th><th>तरीका</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${rows
        .map(r => {
          const ws = getWorkshopById(r.workshopId);
          return `<tr>
                <td><strong>${esc(r.name)}</strong><br><span class="muted-note">${esc(r.mobile)} · ${esc(r.clientCity)}</span></td>
                <td>${esc(ws ? ws.city : r.city)}<br><span class="muted-note">${esc(fmtDateIN(r.date))}</span></td>
                <td>${statusBadge(r)}</td>
                <td>${esc(r.attendanceMethod || '-')}</td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-green" data-mark-att="${esc(r.id)}:Attended">✔ उपस्थित</button>
                  <button type="button" class="btn btn-sm btn-red" data-mark-att="${esc(r.id)}:Absent">✖ अनुपस्थित</button>
                  <button type="button" class="btn btn-sm btn-outline-blue" data-open-resched="${esc(r.id)}">↻ री-शेड्यूल</button>
                  <button type="button" class="btn btn-sm btn-primary" data-open-purch="${esc(r.id)}">💳 सेल दर्ज</button>
                </td>
              </tr>`;
        })
        .join('')}
        </tbody>
      </table>
    `;
  }

  function performGeoCheckin(simulated) {
    const mobile = ($('geoCheckinMobile')?.value || '').replace(/\D/g, '');
    const resEl = $('geoCheckinResult');
    if (!resEl) return;
    resEl.classList.remove('hidden', 'alert-success', 'alert-danger', 'alert-warning');

    if (mobile.length !== 10) {
      resEl.className = 'status-box alert-danger';
      resEl.textContent = 'कृपया अपना 10 अंकों का रजिस्टर्ड मोबाइल नंबर दर्ज करें।';
      return;
    }
    const reg = findRegByMobile(mobile);
    if (!reg) {
      resEl.className = 'status-box alert-danger';
      resEl.textContent = 'यह मोबाइल नंबर किसी भी क्लास/वर्कशॉप में रजिस्टर्ड नहीं है। कृपया पहले रजिस्ट्रेशन करें।';
      return;
    }
    const ws = getWorkshopById(reg.workshopId);
    if (!ws) {
      resEl.className = 'status-box alert-danger';
      resEl.textContent = 'वर्कशॉप विवरण नहीं मिला।';
      return;
    }

    const finalize = (lat, lng, methodLabel) => {
      const targetLat = Number(ws.lat);
      const targetLng = Number(ws.lng);
      const radius = Number(ws.radiusMeters) || 250;
      const dist = haversineMeters(lat, lng, targetLat, targetLng);

      if (ws.mode === 'Offline' && dist > radius && !simulated) {
        resEl.className = 'status-box alert-danger';
        resEl.innerHTML = `आपकी वर्तमान लोकेशन हॉल सेंटर से लगभग <strong>${Math.round(dist)} मीटर</strong> दूर है (सीमा: ${radius} मीटर)। कृपया वर्कशॉप हॉल के अंदर पहुँचकर पुनः प्रयास करें।`;
        return;
      }

      reg.status = 'Attended';
      reg.attendanceMethod = methodLabel + (ws.mode === 'Offline' ? ' (' + Math.round(dist) + 'm)' : ' (ऑनलाइन)');
      reg.checkinAt = new Date().toISOString();
      saveDB();

      resEl.className = 'status-box alert-success';
      resEl.innerHTML = `✔ धन्यवाद <strong>${esc(reg.name)}</strong>! आपकी उपस्थिति दर्ज हो गई है (${esc(ws.city)} · ${esc(fmtDateIN(ws.date))})।`;
      renderAttendanceTable();
      showToast('✔ आपकी उपस्थिति (Attendance) सफलतापूर्वक दर्ज हो गई!');
    };

    if (simulated) {
      finalize(Number(ws.lat), Number(ws.lng), 'Admin Test GPS');
      return;
    }

    if (ws.mode === 'Online') {
      finalize(Number(ws.lat), Number(ws.lng), 'Online Self Check-in');
      return;
    }

    if (!navigator.geolocation) {
      resEl.className = 'status-box alert-warning';
      resEl.textContent = 'आपका ब्राउज़र GPS लोकेशन सपोर्ट नहीं करता। कृपया एडमिन डेस्क पर उपस्थिति दर्ज कराएं।';
      return;
    }

    resEl.className = 'status-box';
    resEl.textContent = '📡 आपकी GPS लोकेशन जाँची जा रही है...';
    navigator.geolocation.getCurrentPosition(
      pos => finalize(pos.coords.latitude, pos.coords.longitude, 'GPS Verified'),
      () => {
        resEl.className = 'status-box alert-danger';
        resEl.textContent = 'GPS लोकेशन की अनुमति नहीं मिली। कृपया ब्राउज़र में Location Permission Allow करें या एडमिन से संपर्क करें।';
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  /* ==========================================================================
     MODALS: RESCHEDULE & SOFTWARE PURCHASE
     ========================================================================== */
  function openRescheduleModal(regId) {
    const reg = db.registrations.find(r => r.id === regId);
    if (!reg) return;
    $('reschedRegId').value = reg.id;
    $('reschedClientInfo').textContent = reg.name + ' (' + reg.mobile + ') — वर्तमान: ' + reg.city + ' ' + fmtDateIN(reg.date);
    const sel = $('reschedTargetWs');
    sel.innerHTML = sortedWorkshops(db.workshops.filter(w => isWsOpen(w) && w.id !== reg.workshopId))
      .map(w => `<option value="${esc(w.id)}">${esc(fmtDateIN(w.date))} · ${esc(w.city)} (${esc(modeHindi(w.mode))})</option>`)
      .join('');
    $('reschedNote').value = '';
    $('rescheduleModal')?.classList.remove('hidden');
  }

  function computeDealerCommission(dealerId, amount) {
    const d = db.dealers.find(x => x.id === dealerId);
    if (!d) return 0;
    const val = Number(d.commValue) || 0;
    return d.commType === 'flat' ? val : Math.round((Number(amount) * val) / 100);
  }

  function getSelectedRadio(name) {
    const chk = document.querySelector(`input[name="${name}"]:checked`);
    return chk ? chk.value : 'none';
  }

  function setSelectedRadio(name, val) {
    const r = document.querySelector(`input[name="${name}"][value="${val}"]`) || document.querySelector(`input[name="${name}"][value="none"]`);
    if (r) r.checked = true;
  }

  function openPurchaseModal(regId) {
    const reg = db.registrations.find(r => r.id === regId);
    if (!reg) return;
    const elig = getParticipantOfferEligibility(reg);
    const baseCalc = getPricingCalc();

    $('purchRegId').value = reg.id;
    $('purchClientInfo').textContent = reg.name + ' (' + reg.mobile + ') — ' + reg.clientCity;
    $('purchApplyWorkshopOffer').checked = baseCalc.offerEnabled;

    if ($('purchEarlyLabel')) {
      $('purchEarlyLabel').textContent =
        `ऑफर 2: ${baseCalc.offerEarlyTitle} (प्रथम ${baseCalc.offerEarlyCount} को ${formatOfferRate(baseCalc.offerEarlyType, baseCalc.offerEarlyValue)})` +
        (elig.earlyEligible ? ` ✔ पात्र (रैंक #${elig.entryRank})` : elig.entryRank ? ` (रैंक #${elig.entryRank})` : ' (उपस्थिति बाकी)');
    }
    if ($('purchFirstBookLabel')) {
      $('purchFirstBookLabel').textContent =
        `ऑफर 3: ${baseCalc.offerFirstBookTitle} (प्रथम ${baseCalc.offerFirstBookCount} को ${formatOfferRate(baseCalc.offerFirstBookType, baseCalc.offerFirstBookValue)})` +
        (elig.firstBookEligible ? ` ✔ पात्र (बुकिंग #${elig.bookingRank})` : ` (बुकिंग #${elig.bookingRank})`);
    }
    const noteEl = $('purchAutoEligNote');
    if (noteEl) {
      noteEl.textContent = elig.note || 'नियम: ऑफर 2 व 3 में से केवल एक ही बोनस लागू होगा।';
      noteEl.classList.toggle('hidden', !elig.note);
    }

    setSelectedRadio('purchBonusChoice', elig.recommendedBonus);

    const dlrSel = $('purchDealerId');
    dlrSel.innerHTML =
      '<option value="">डायरेक्ट कंपनी सेल (कोई डीलर नहीं)</option>' +
      db.dealers.map(d => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.city)})</option>`).join('');
    dlrSel.value = reg.dealerId || '';

    const calc = getPricingCalc(null, {
      applyOffer1: $('purchApplyWorkshopOffer').checked,
      bonusChoice: getSelectedRadio('purchBonusChoice')
    });
    $('purchFinalAmount').value = reg.purchased && reg.finalAmount ? reg.finalAmount : calc.finalPrice;
    $('purchPayMode').value = reg.payMode || 'UPI';
    $('purchLicenseKey').value = reg.licenseKey || 'SD-AI-' + new Date().getFullYear() + '-' + gen4DigitPin();
    syncPurchaseModalPreview(false);
    $('purchaseModal')?.classList.remove('hidden');
  }

  function syncPurchaseModalPreview(recalcAmount) {
    const calc = getPricingCalc(null, {
      applyOffer1: !!$('purchApplyWorkshopOffer')?.checked,
      bonusChoice: getSelectedRadio('purchBonusChoice')
    });
    if (recalcAmount && $('purchFinalAmount')) {
      $('purchFinalAmount').value = calc.finalPrice;
    }
    if ($('purchPriceSummary')) {
      $('purchPriceSummary').innerHTML =
        `MRP: ${fmtMoney(calc.mrp)} · ${esc(calc.discountName)} (${calc.discPct}%): ${fmtMoney(calc.afterDisc)}` +
        (calc.extraAmt > 0 ? ` · ऑफर 1 (-${fmtMoney(calc.extraAmt)}): ${fmtMoney(calc.workshopFinal)}` : '') +
        (calc.chosenBonusAmt > 0 ? ` · ${esc(calc.chosenBonusLabel)} (-${fmtMoney(calc.chosenBonusAmt)})` : '') +
        ` · सुझाव मूल्य: <strong>${fmtMoney(calc.finalPrice)}</strong>`;
    }
    const amt = Number($('purchFinalAmount')?.value) || 0;
    const dlrId = $('purchDealerId')?.value || '';
    const comm = computeDealerCommission(dlrId, amt);
    if ($('purchDealerCommPreview')) {
      $('purchDealerCommPreview').value = comm;
    }
  }

  function syncDirectSalePricing(recalcAmount) {
    const reg = db.registrations.find(r => r.id === $('dsRegId')?.value) || null;
    const elig = getParticipantOfferEligibility(reg);
    const baseCalc = getPricingCalc();

    if ($('dsEarlyLabel')) {
      $('dsEarlyLabel').textContent =
        `ऑफर 2: ${baseCalc.offerEarlyTitle} (${formatOfferRate(baseCalc.offerEarlyType, baseCalc.offerEarlyValue)})` +
        (elig.earlyEligible ? ` ✔ पात्र (रैंक #${elig.entryRank})` : '');
    }
    if ($('dsFirstBookLabel')) {
      $('dsFirstBookLabel').textContent =
        `ऑफर 3: ${baseCalc.offerFirstBookTitle} (${formatOfferRate(baseCalc.offerFirstBookType, baseCalc.offerFirstBookValue)})` +
        (elig.firstBookEligible ? ` ✔ पात्र (बुकिंग #${elig.bookingRank})` : '');
    }
    const noteEl = $('dsAutoEligNote');
    if (noteEl) {
      noteEl.textContent = elig.note || '';
      noteEl.classList.toggle('hidden', !elig.note);
    }

    if (recalcAmount === 'auto') {
      setSelectedRadio('dsBonusChoice', elig.recommendedBonus);
    }

    const calc = getPricingCalc(null, {
      applyOffer1: !!$('dsApplyOffer')?.checked,
      bonusChoice: getSelectedRadio('dsBonusChoice')
    });
    if (recalcAmount && $('dsAmount')) {
      $('dsAmount').value = calc.finalPrice;
    }
    if ($('dsPriceBreakdown')) {
      $('dsPriceBreakdown').innerHTML =
        `MRP: ${fmtMoney(calc.mrp)} · ${esc(calc.discountName)} (${calc.discPct}%): ${fmtMoney(calc.afterDisc)}` +
        (calc.extraAmt > 0 ? ` · ऑफर 1: -${fmtMoney(calc.extraAmt)}` : '') +
        (calc.chosenBonusAmt > 0 ? ` · बोनस: -${fmtMoney(calc.chosenBonusAmt)}` : '') +
        ` · देय मूल्य: <strong>${fmtMoney(calc.finalPrice)}</strong>`;
    }
  }

  /* ==========================================================================
     TRANSACTIONS (SALE, RECEIVED/PAID, EXPENSES, STAFF PAYMENT)
     ========================================================================== */
  function renderTxSaleView() {
    const regSel = $('dsRegId');
    const dlrSel = $('dsDealerId');
    const calc = getPricingCalc();

    if (regSel) {
      const pending = db.registrations.filter(r => !r.purchased);
      regSel.innerHTML = pending.length
        ? pending.map(r => `<option value="${esc(r.id)}">${esc(r.name)} (${esc(r.mobile)}) — ${esc(r.city)}</option>`).join('')
        : '<option value="">सभी रजिस्टर्ड क्लाइंट खरीद चुके हैं</option>';
    }
    if (dlrSel) {
      dlrSel.innerHTML =
        '<option value="">डायरेक्ट कंपनी सेल</option>' +
        db.dealers.map(d => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('');
      if (session && session.role === 'Dealer') dlrSel.value = session.id;
    }
    if ($('dsApplyOffer')) $('dsApplyOffer').checked = calc.offerEnabled;
    if ($('dsLicenseKey') && !$('dsLicenseKey').value) {
      $('dsLicenseKey').value = 'SD-AI-2026-' + gen4DigitPin();
    }
    syncDirectSalePricing('auto');

    const wrap = $('directSaleTableWrap');
    if (!wrap) return;
    let sold = db.registrations.filter(r => r.purchased);
    if (session && session.role === 'Dealer') {
      sold = sold.filter(r => r.dealerId === session.id);
    }
    wrap.innerHTML = sold.length
      ? `<table class="data-table"><thead><tr><th>ग्राहक</th><th>राशि</th><th>मोड</th><th>लाइसेंस Key</th><th>डीलर / कमीशन</th></tr></thead><tbody>
          ${sold
        .map(r => {
          const d = db.dealers.find(x => x.id === r.dealerId);
          return `<tr>
                <td><strong>${esc(r.name)}</strong><br><span class="muted-note">${esc(r.mobile)}</span></td>
                <td><strong>${fmtMoney(r.finalAmount)}</strong></td>
                <td>${esc(r.payMode || '-')}</td>
                <td><code>${esc(r.licenseKey || '-')}</code></td>
                <td>${d ? esc(d.name) + ' (' + fmtMoney(r.commissionAmount) + ')' : 'डायरेक्ट कंपनी'}</td>
              </tr>`;
        })
        .join('')}
        </tbody></table>`
      : '<p class="muted-note">अभी कोई सॉफ्टवेयर लाइसेंस सेल दर्ज नहीं है।</p>';
  }

  function populateLedgerParties() {
    const cat = $('mtxCategory')?.value || 'Dealer';
    const sel = $('mtxPartyId');
    if (!sel) return;
    let list = [];
    if (cat === 'Dealer') list = db.dealers.map(d => ({ id: d.id, label: d.name }));
    else if (cat === 'Partner') list = db.partners.map(p => ({ id: p.id, label: p.name }));
    else list = db.registrations.map(r => ({ id: r.id, label: r.name + ' (' + r.mobile + ')' }));

    sel.innerHTML = list.length
      ? list.map(x => `<option value="${esc(x.id)}">${esc(x.label)}</option>`).join('')
      : '<option value="GENERAL">सामान्य / अन्य</option>';
  }

  function renderTxReceivedView() {
    populateLedgerParties();
    if ($('mtxDate') && !$('mtxDate').value) {
      $('mtxDate').value = new Date().toISOString().slice(0, 10);
    }
    const wrap = $('moneyTxTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.ledger.length
      ? `<table class="data-table"><thead><tr><th>दिनांक</th><th>श्रेणी / पार्टी</th><th>प्रकार</th><th>राशि</th><th>मोड</th><th>विवरण</th></tr></thead><tbody>
          ${db.ledger
        .slice()
        .reverse()
        .map(l => `<tr>
              <td>${esc(fmtDateIN(l.date))}</td>
              <td><span class="badge badge-blue">${esc(l.category)}</span> ${esc(l.partyName)}</td>
              <td>${l.type === 'Received' ? '<span class="badge badge-green">प्राप्त</span>' : '<span class="badge badge-red">भुगतान</span>'}</td>
              <td><strong>${fmtMoney(l.amount)}</strong></td>
              <td>${esc(l.mode)}</td>
              <td>${esc(l.note || '-')}</td>
            </tr>`).join('')}
        </tbody></table>`
      : '<p class="muted-note">अभी कोई लेनदेन दर्ज नहीं है।</p>';
  }

  function renderTxExpenseView() {
    if ($('expWorkshopId')) {
      $('expWorkshopId').innerHTML = sortedWorkshops(db.workshops)
        .map(w => `<option value="${esc(w.id)}">${esc(fmtDateIN(w.date))} · ${esc(w.city)}</option>`)
        .join('');
    }
    if ($('expHeadId')) {
      $('expHeadId').innerHTML = db.expenseHeads
        .map(h => `<option value="${esc(h.id)}">${esc(h.name)}</option>`)
        .join('');
    }
    if ($('expDate') && !$('expDate').value) {
      $('expDate').value = new Date().toISOString().slice(0, 10);
    }
    const total = db.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    if ($('adminTotalExpBadge')) $('adminTotalExpBadge').textContent = 'कुल खर्च: ' + fmtMoney(total);

    const wrap = $('adminExpensesTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.expenses.length
      ? `<table class="data-table"><thead><tr><th>दिनांक</th><th>वर्कशॉप</th><th>खर्च शीर्षक</th><th>राशि</th><th>विवरण</th><th></th></tr></thead><tbody>
          ${db.expenses
        .slice()
        .reverse()
        .map(ex => {
          const ws = getWorkshopById(ex.workshopId);
          const hd = db.expenseHeads.find(h => h.id === ex.headId);
          return `<tr>
                <td>${esc(fmtDateIN(ex.date))}</td>
                <td>${esc(ws ? ws.city : ex.workshopId)}</td>
                <td>${esc(hd ? hd.name : ex.headId)}</td>
                <td><strong>${fmtMoney(ex.amount)}</strong> (${esc(ex.paidBy)})</td>
                <td>${esc(ex.note || '-')}</td>
                <td><button type="button" class="btn btn-sm btn-red" data-del-expense="${esc(ex.id)}">हटाएं</button></td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई खर्च दर्ज नहीं है।</p>';
  }

  function renderTxStaffView() {
    if ($('spStaffId')) {
      $('spStaffId').innerHTML = db.staff
        .map(s => `<option value="${esc(s.id)}">${esc(s.name)} (${esc(s.role)})</option>`)
        .join('');
    }
    if ($('spDate') && !$('spDate').value) {
      $('spDate').value = new Date().toISOString().slice(0, 10);
    }
    const wrap = $('staffPaymentsTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.staffPayments.length
      ? `<table class="data-table"><thead><tr><th>दिनांक</th><th>स्टाफ</th><th>प्रकार</th><th>राशि</th><th>माध्यम</th><th>नोट</th></tr></thead><tbody>
          ${db.staffPayments
        .slice()
        .reverse()
        .map(sp => {
          const st = db.staff.find(x => x.id === sp.staffId);
          return `<tr>
                <td>${esc(fmtDateIN(sp.date))}</td>
                <td><strong>${esc(st ? st.name : sp.staffId)}</strong></td>
                <td>${esc(sp.type)}</td>
                <td><strong>${fmtMoney(sp.amount)}</strong></td>
                <td>${esc(sp.mode)}</td>
                <td>${esc(sp.note || '-')}</td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई स्टाफ भुगतान दर्ज नहीं है।</p>';
  }

  /* ==========================================================================
     MASTERS (WORKSHOP, EXP HEAD, PRICING, DEALER, PARTNER, STAFF, ADMIN, PERMS)
     ========================================================================== */
  function renderAdminCategoryView() {
    const cats = db.categories || [];
    const sumWrap = $('catStatusSummary');
    if (sumWrap) {
      const onlineCat = cats.filter(c => c.mode === 'Online' && c.enabled !== false);
      const offlineCat = cats.filter(c => c.mode === 'Offline' && c.enabled !== false);
      const onDev = onlineCat.some(c => c.allowDeveloper !== false);
      const onDlr = onlineCat.some(c => c.allowDealer !== false);
      const offDev = offlineCat.some(c => c.allowDeveloper !== false);
      const offDlr = offlineCat.some(c => c.allowDealer !== false);
      sumWrap.innerHTML = `
        <div class="cat-summary-box">
          <strong>रेगुलर क्लास (ऑनलाइन):</strong> ${onlineCat.length ? '<span class="badge badge-green">ON</span>' : '<span class="badge badge-red">OFF</span>'}<br>
          <span class="muted-note">डेवलपर द्वारा: <strong>${onDev ? 'ON' : 'OFF'}</strong> · डीलर द्वारा: <strong>${onDlr ? 'ON' : 'OFF'}</strong></span>
        </div>
        <div class="cat-summary-box">
          <strong>वर्कशॉप (ऑफलाइन हॉल):</strong> ${offlineCat.length ? '<span class="badge badge-green">ON</span>' : '<span class="badge badge-red">OFF</span>'}<br>
          <span class="muted-note">डेवलपर द्वारा: <strong>${offDev ? 'ON' : 'OFF'}</strong> · डीलर द्वारा: <strong>${offDlr ? 'ON' : 'OFF'}</strong></span>
        </div>
      `;
    }

    const wrap = $('adminCategoriesTableWrap');
    if (!wrap) return;
    wrap.innerHTML = cats.length
      ? `<table class="data-table">
          <thead><tr><th>कैटेगरी नाम</th><th>प्रकार</th><th>कैटेगरी ऑन/ऑफ</th><th>डेवलपर द्वारा</th><th>डीलर द्वारा</th><th>एक्शन</th></tr></thead>
          <tbody>
            ${cats
        .map(c => {
          const isDefault = c.id === 'CAT-ONLINE' || c.id === 'CAT-OFFLINE';
          return `<tr>
                  <td><strong>${esc(c.name)}</strong><br><span class="muted-note">${esc(c.id)}</span></td>
                  <td><span class="badge ${c.mode === 'Online' ? 'badge-blue' : 'badge-pink'}">${esc(modeHindi(c.mode))}</span></td>
                  <td><button type="button" class="toggle-pill-btn ${c.enabled !== false ? 'is-on' : 'is-off'}" data-toggle-cat-enabled="${esc(c.id)}">${c.enabled !== false ? '✔ ON (चालू)' : '✖ OFF (बंद)'}</button></td>
                  <td><button type="button" class="toggle-pill-btn ${c.allowDeveloper !== false ? 'is-on' : 'is-off'}" data-toggle-cat-dev="${esc(c.id)}">${c.allowDeveloper !== false ? '✔ डेवलपर ON' : '✖ डेवलपर OFF'}</button></td>
                  <td><button type="button" class="toggle-pill-btn ${c.allowDealer !== false ? 'is-on' : 'is-off'}" data-toggle-cat-dealer="${esc(c.id)}">${c.allowDealer !== false ? '✔ डीलर ON' : '✖ डीलर OFF'}</button></td>
                  <td>${isDefault ? '<span class="muted-note">मुख्य कैटेगरी</span>' : `<button type="button" class="btn btn-sm btn-red" data-del-cat="${esc(c.id)}">हटाएं</button>`}</td>
                </tr>`;
        })
        .join('')}
          </tbody>
        </table>`
      : '<p class="muted-note">कोई कैटेगरी नहीं मिली।</p>';
  }

  function syncWorkshopCategoryCompat() {
    const catSel = $('wsCategoryId');
    const modeSel = $('wsMode');
    const orgSel = $('wsOrganizerType');
    const hint = $('wsCategoryCompatHint');
    if (!catSel) return;
    const cat = (db.categories || []).find(c => c.id === catSel.value) || null;
    if (cat && modeSel) modeSel.value = cat.mode;
    if (cat && orgSel) {
      const devOpt = orgSel.querySelector('option[value="Developer"]');
      const dlrOpt = orgSel.querySelector('option[value="Dealer"]');
      if (devOpt) devOpt.disabled = cat.allowDeveloper === false;
      if (dlrOpt) dlrOpt.disabled = cat.allowDealer === false;
      if (orgSel.value === 'Dealer' && cat.allowDealer === false && cat.allowDeveloper !== false) orgSel.value = 'Developer';
      if (orgSel.value === 'Developer' && cat.allowDeveloper === false && cat.allowDealer !== false) orgSel.value = 'Dealer';
    }
    if (hint && cat) {
      hint.innerHTML =
        `चयनित कैटेगरी: <strong>${esc(cat.name)}</strong> (${cat.enabled !== false ? 'ON' : 'OFF'}) — ` +
        `डेवलपर: <strong>${cat.allowDeveloper !== false ? 'अनुमत' : 'बंद'}</strong> · ` +
        `डीलर: <strong>${cat.allowDealer !== false ? 'अनुमत' : 'बंद'}</strong>`;
    }
  }

  function renderAdminWorkshopsView() {
    const catSel = $('wsCategoryId');
    if (catSel) {
      const prev = catSel.value;
      const cats = db.categories || [];
      catSel.innerHTML = cats
        .map(c => `<option value="${esc(c.id)}">${esc(c.name)} ${c.enabled === false ? '(OFF)' : ''}</option>`)
        .join('');
      if (prev && cats.some(c => c.id === prev)) catSel.value = prev;
      syncWorkshopCategoryCompat();
    }

    const wrap = $('adminWorkshopsTableWrap');
    if (!wrap) return;
    const list = sortedWorkshops(db.workshops);
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>दिनांक / समय</th><th>कैटेगरी व शहर</th><th>आयोजक / संपर्क</th><th>GPS लोकेशन</th><th>सीटें / स्थिति</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${list
        .map(w => {
          const booked = getBookedCount(w.id);
          const cat = getWorkshopCategory(w);
          const allowed = isWorkshopAllowedByCategory(w);
          return `<tr>
                <td><strong>${esc(fmtDateIN(w.date))}</strong><br><span class="muted-note">${esc(w.time)}</span></td>
                <td><span class="badge ${w.mode === 'Online' ? 'badge-blue' : 'badge-pink'}">${esc(cat ? cat.name : w.mode)}</span> <strong>${esc(w.city)}</strong><br><span class="muted-note">${esc(w.title)}</span></td>
                <td><strong>${esc(orgHindi(w.organizerType))}</strong>: ${esc(w.organizerName)}<br><span class="muted-note">${esc(w.contactNo)}</span></td>
                <td><code>${Number(w.lat).toFixed(4)}, ${Number(w.lng).toFixed(4)}</code><br><span class="muted-note">${w.radiusMeters}m दायरा</span></td>
                <td>${booked} / ${w.capacity}<br><span class="badge ${allowed ? 'badge-green' : 'badge-red'}">${allowed ? esc(w.status) : 'कैटेगरी/आयोजक OFF'}</span></td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-ws="${esc(w.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-ws="${esc(w.id)}">हटाएं</button>
                </td>
              </tr>`;
        })
        .join('')}
        </tbody>
      </table>
    `;
  }

  function loadWorkshopIntoForm(wsId) {
    const ws = getWorkshopById(wsId);
    if (!ws) return;
    $('editWsId').value = ws.id;
    $('wsFormHeading').textContent = 'वर्कशॉप एडिट करें (' + ws.id + ')';
    if ($('wsCategoryId')) $('wsCategoryId').value = ws.categoryId || (ws.mode === 'Online' ? 'CAT-ONLINE' : 'CAT-OFFLINE');
    $('wsMode').value = ws.mode;
    syncWorkshopCategoryCompat();
    $('wsOrganizerType').value = ws.organizerType || 'Developer';
    $('wsOrganizerName').value = ws.organizerName || '';
    $('wsContactNo').value = ws.contactNo || '';
    $('wsTitle').value = ws.title || '';
    $('wsCity').value = ws.city || '';
    $('wsDuration').value = ws.duration || '';
    $('wsVenue').value = ws.venue || '';
    $('wsDate').value = ws.date || '';
    $('wsTime').value = ws.time || '';
    $('wsLat').value = ws.lat || '';
    $('wsLng').value = ws.lng || '';
    $('wsRadius').value = ws.radiusMeters || 250;
    $('wsCapacity').value = ws.capacity || 100;
    $('wsStatus').value = ws.status || 'Active';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAdminExpHeadView() {
    if ($('adminExpenseHeadsList')) {
      $('adminExpenseHeadsList').innerHTML = db.expenseHeads
        .map(h => `<div class="chip-row"><span>${esc(h.name)}</span><button type="button" class="btn btn-sm btn-red" data-del-exphead="${esc(h.id)}">✖</button></div>`)
        .join('');
    }
    if ($('adminExpenseHeadSummaryWrap')) {
      $('adminExpenseHeadSummaryWrap').innerHTML = `
        <table class="data-table">
          <thead><tr><th>खर्च शीर्षक</th><th>एंट्री संख्या</th><th>कुल खर्च</th></tr></thead>
          <tbody>
            ${db.expenseHeads
          .map(h => {
            const matching = db.expenses.filter(e => e.headId === h.id);
            const sum = matching.reduce((s, e) => s + (Number(e.amount) || 0), 0);
            return `<tr><td>${esc(h.name)}</td><td>${matching.length}</td><td><strong>${fmtMoney(sum)}</strong></td></tr>`;
          })
          .join('')}
          </tbody>
        </table>
      `;
    }
  }

  function renderAdminPricingView() {
    const p = db.pricing;
    if ($('priceMrp')) $('priceMrp').value = p.mrp;
    if ($('priceDiscountName')) $('priceDiscountName').value = p.discountName || 'सॉफ्टवेयर लॉन्चिंग ऑफर';
    if ($('priceDiscountBadge')) $('priceDiscountBadge').value = p.discountBadge !== undefined ? p.discountBadge : '(Limited Time)';
    if ($('priceDiscountPct')) $('priceDiscountPct').value = p.discountPct;
    if ($('offerEnabled')) $('offerEnabled').checked = !!p.offerEnabled;
    if ($('offerTitle')) $('offerTitle').value = p.offerTitle || 'अतिरिक्त छूट';
    if ($('offerExtraType')) $('offerExtraType').value = p.offerExtraType || 'flat';
    if ($('offerExtraValue')) $('offerExtraValue').value = p.offerExtraValue || 0;

    if ($('offerEarlyEnabled')) $('offerEarlyEnabled').checked = !!p.offerEarlyEnabled;
    if ($('offerEarlyTitle')) $('offerEarlyTitle').value = p.offerEarlyTitle || 'फर्स्ट हॉल एंट्री / अर्ली अटेंडेंस ऑफर';
    if ($('offerEarlyCount')) $('offerEarlyCount').value = p.offerEarlyCount || 5;
    if ($('offerEarlyType')) $('offerEarlyType').value = p.offerEarlyType || 'flat';
    if ($('offerEarlyValue')) $('offerEarlyValue').value = p.offerEarlyValue || 0;

    if ($('offerFirstBookEnabled')) $('offerFirstBookEnabled').checked = !!p.offerFirstBookEnabled;
    if ($('offerFirstBookTitle')) $('offerFirstBookTitle').value = p.offerFirstBookTitle || 'फर्स्ट बुकिंग स्पेशल ऑफर';
    if ($('offerFirstBookCount')) $('offerFirstBookCount').value = p.offerFirstBookCount || 5;
    if ($('offerFirstBookType')) $('offerFirstBookType').value = p.offerFirstBookType || 'flat';
    if ($('offerFirstBookValue')) $('offerFirstBookValue').value = p.offerFirstBookValue || 0;

    if ($('offer4Enabled')) $('offer4Enabled').checked = p.offer4Enabled !== undefined ? !!p.offer4Enabled : true;
    if ($('offer4Title')) {
      $('offer4Title').value =
        p.offer4Title !== undefined
          ? p.offer4Title
          : 'केवल वर्कशॉप और रेगुलर क्लास के दिन बुक करने पर अतिरिक्त छूट + 1 साल की फ्री एआई अपडेट';
    }

    if ($('offer5Enabled')) $('offer5Enabled').checked = !!p.offer5Enabled;
    if ($('offer5Title')) $('offer5Title').value = p.offer5Title || '';
    if ($('offer5Type')) $('offer5Type').value = p.offer5Type || 'none';
    if ($('offer5Value')) $('offer5Value').value = p.offer5Value || 0;

    if ($('offerNote')) $('offerNote').value = p.offerNote || '';
    updatePricingPreview();
  }

  function updatePricingPreview() {
    const draft = {
      mrp: Number($('priceMrp')?.value) || 0,
      discountName: ($('priceDiscountName')?.value || 'सामान्य डिस्काउंट').trim(),
      discountBadge: ($('priceDiscountBadge')?.value || '').trim(),
      discountPct: Number($('priceDiscountPct')?.value) || 0,
      offerEnabled: !!$('offerEnabled')?.checked,
      offerTitle: $('offerTitle')?.value || 'अतिरिक्त छूट',
      offerExtraType: $('offerExtraType')?.value || 'flat',
      offerExtraValue: Number($('offerExtraValue')?.value) || 0,
      offerEarlyEnabled: !!$('offerEarlyEnabled')?.checked,
      offerEarlyTitle: $('offerEarlyTitle')?.value || 'फर्स्ट हॉल एंट्री ऑफर',
      offerEarlyCount: Number($('offerEarlyCount')?.value) || 1,
      offerEarlyType: $('offerEarlyType')?.value || 'flat',
      offerEarlyValue: Number($('offerEarlyValue')?.value) || 0,
      offerFirstBookEnabled: !!$('offerFirstBookEnabled')?.checked,
      offerFirstBookTitle: $('offerFirstBookTitle')?.value || 'फर्स्ट बुकिंग स्पेशल ऑफर',
      offerFirstBookCount: Number($('offerFirstBookCount')?.value) || 5,
      offerFirstBookType: $('offerFirstBookType')?.value || 'flat',
      offerFirstBookValue: Number($('offerFirstBookValue')?.value) || 0,
      offer4Enabled: !!$('offer4Enabled')?.checked,
      offer4Title: $('offer4Title')?.value || '',
      offer5Enabled: !!$('offer5Enabled')?.checked,
      offer5Title: $('offer5Title')?.value || '',
      offer5Type: $('offer5Type')?.value || 'none',
      offer5Value: Number($('offer5Value')?.value) || 0,
      offerNote: $('offerNote')?.value || ''
    };
    const calc = getPricingCalc(draft);
    if ($('adminPricingPreview')) {
      $('adminPricingPreview').innerHTML = buildPricingHtml(calc, true);
    }
  }

  function renderAdminDealersView() {
    const wrap = $('adminDealersTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.dealers.length
      ? `<table class="data-table"><thead><tr><th>डीलर / शहर</th><th>User ID / पासवर्ड</th><th>कमीशन दर</th><th>कुल सेल / कमीशन</th><th>भुगतान व बकाया</th></tr></thead><tbody>
          ${db.dealers
        .map(d => {
          const sales = db.registrations.filter(r => r.purchased && r.dealerId === d.id);
          const earned = sales.reduce((s, r) => s + (Number(r.commissionAmount) || 0), 0);
          const paid = db.ledger
            .filter(l => l.category === 'Dealer' && l.partyId === d.id && l.type === 'Paid')
            .reduce((s, l) => s + (Number(l.amount) || 0), 0);
          const bal = earned - paid;
          return `<tr>
                <td><strong>${esc(d.name)}</strong><br><span class="muted-note">${esc(d.city)} · ${esc(d.mobile)}</span></td>
                <td><code>${esc(d.userId)}</code> / <code>${esc(d.password)}</code></td>
                <td>${d.commType === 'flat' ? fmtMoney(d.commValue) + ' फिक्स' : d.commValue + '%'}</td>
                <td>${sales.length} लाइसेंस<br><strong>${fmtMoney(earned)}</strong></td>
                <td>दिया: ${fmtMoney(paid)}<br><strong>बकाया: ${fmtMoney(bal)}</strong></td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई डीलर नहीं जुड़ा है।</p>';
  }

  function renderAdminPartnersView() {
    const totalPct = db.partners.reduce((s, p) => s + (Number(p.sharePct) || 0), 0);
    if ($('partnerShareTotalBadge')) {
      $('partnerShareTotalBadge').textContent = 'कुल शेयर: ' + totalPct + '%';
    }
    const netProfit = computeNetProfit();
    const wrap = $('adminPartnersSummaryWrap');
    if (!wrap) return;
    wrap.innerHTML = `
      <p class="muted-note">वर्तमान शुद्ध लाभ (Net Profit): <strong>${fmtMoney(netProfit)}</strong></p>
      <table class="data-table">
        <thead><tr><th>पार्टनर</th><th>शेयर (%)</th><th>प्रॉफिट हिस्सा</th><th>दिया गया भुगतान</th><th></th></tr></thead>
        <tbody>
          ${db.partners
        .map(p => {
          const shareAmt = Math.round((netProfit * (Number(p.sharePct) || 0)) / 100);
          const paid = db.ledger
            .filter(l => l.category === 'Partner' && l.partyId === p.id && l.type === 'Paid')
            .reduce((s, l) => s + (Number(l.amount) || 0), 0);
          return `<tr>
                <td><strong>${esc(p.name)}</strong><br><span class="muted-note">${esc(p.mobile)} · ${esc(p.roleNote || '')}</span></td>
                <td><strong>${p.sharePct}%</strong></td>
                <td>${fmtMoney(shareAmt)}</td>
                <td>${fmtMoney(paid)}</td>
                <td><button type="button" class="btn btn-sm btn-red" data-del-partner="${esc(p.id)}">हटाएं</button></td>
              </tr>`;
        })
        .join('')}
        </tbody>
      </table>
    `;
  }

  function renderAdminStaffView() {
    const wrap = $('adminStaffTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.staff.length
      ? `<table class="data-table"><thead><tr><th>स्टाफ नाम</th><th>पद / कार्य</th><th>शहर</th><th>मासिक वेतन</th><th>कुल भुगतान</th></tr></thead><tbody>
          ${db.staff
        .map(s => {
          const paid = db.staffPayments
            .filter(sp => sp.staffId === s.id)
            .reduce((acc, sp) => acc + (Number(sp.amount) || 0), 0);
          return `<tr>
                <td><strong>${esc(s.name)}</strong><br><span class="muted-note">${esc(s.mobile)}</span></td>
                <td>${esc(s.role)}</td>
                <td>${esc(s.city)}</td>
                <td>${fmtMoney(s.salary)}</td>
                <td><strong>${fmtMoney(paid)}</strong></td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई स्टाफ सदस्य दर्ज नहीं है।</p>';
  }

  function renderAdminUsersView() {
    const wrap = $('adminUsersTableWrap');
    if (!wrap) return;
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>नाम</th><th>User ID</th><th>पासवर्ड</th><th>रोल / शहर</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${db.admins
        .map(a => `<tr>
              <td><strong>${esc(a.name)}</strong></td>
              <td><code>${esc(a.userId)}</code></td>
              <td><code>${esc(a.password)}</code></td>
              <td><span class="badge badge-blue">${esc(a.role)}</span> ${esc(a.city || '')}</td>
              <td>${db.admins.length > 1 ? `<button type="button" class="btn btn-sm btn-red" data-del-admin="${esc(a.id)}">हटाएं</button>` : '-'}</td>
            </tr>`)
        .join('')}
        </tbody>
      </table>
    `;
  }

  function renderPermissionsMatrix() {
    const wrap = $('rolePermissionsMatrixWrap');
    if (!wrap) return;
    const roles = ['End User', 'Dealer', 'Admin'];
    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>फीचर / मेनू / अनुमति</th>
            <th>एंड यूज़र (End User)</th>
            <th>डीलर (Dealer)</th>
            <th>एडमिन (Admin)</th>
          </tr>
        </thead>
        <tbody>
          ${PERMISSION_ROWS.map(row => `
            <tr>
              <td><strong>${esc(row.label)}</strong></td>
              ${roles
        .map(r => {
          const checked = !!(db.rolePermissions[r] && db.rolePermissions[r][row.key]);
          return `<td style="text-align:center;"><input type="checkbox" class="perm-check" data-perm-role="${esc(r)}" data-perm-key="${esc(row.key)}" ${checked ? 'checked' : ''} /></td>`;
        })
        .join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  /* ==========================================================================
     REPORTS (WORKSHOP, STAFF, FINANCIAL, LEDGER, CREDENTIALS)
     ========================================================================== */
  function getFilteredWorkshopReportRows() {
    const q = ($('repSearchInput')?.value || '').trim().toLowerCase();
    const modeFilter = $('repModeFilter')?.value || 'all';
    const wsFilter = $('repWorkshopFilter')?.value || 'all';

    return db.registrations.filter(r => {
      if (session && session.role === 'Dealer' && r.dealerId !== session.id) return false;
      if (wrSubTab === 'present' && r.status !== 'Attended') return false;
      if (wrSubTab === 'absent' && r.status !== 'Absent') return false;
      if (wrSubTab === 'rescheduled' && r.status !== 'Rescheduled' && !r.rescheduledFrom) return false;
      if (wrSubTab === 'purchased' && !r.purchased) return false;
      if (wrSubTab === 'leads' && r.purchased) return false;
      if (modeFilter !== 'all' && r.mode !== modeFilter) return false;
      if (wsFilter !== 'all' && r.workshopId !== wsFilter) return false;
      if (
        q &&
        !(
          (r.name || '').toLowerCase().includes(q) ||
          (r.mobile || '').includes(q) ||
          (r.city || '').toLowerCase().includes(q) ||
          (r.clientCity || '').toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }

  function renderWorkshopReportView() {
    const wsSel = $('repWorkshopFilter');
    if (wsSel) {
      const prev = wsSel.value || 'all';
      wsSel.innerHTML =
        '<option value="all">सभी क्लास/वर्कशॉप</option>' +
        sortedWorkshops(db.workshops)
          .map(w => `<option value="${esc(w.id)}">${esc(fmtDateIN(w.date))} · ${esc(w.city)}</option>`)
          .join('');
      wsSel.value = prev;
    }

    const scopeRegs =
      session && session.role === 'Dealer'
        ? db.registrations.filter(r => r.dealerId === session.id)
        : db.registrations;

    const total = scopeRegs.length;
    const present = scopeRegs.filter(r => r.status === 'Attended').length;
    const absent = scopeRegs.filter(r => r.status === 'Absent').length;
    const sold = scopeRegs.filter(r => r.purchased).length;
    const rev = scopeRegs.filter(r => r.purchased).reduce((s, r) => s + (Number(r.finalAmount) || 0), 0);

    if ($('reportKpiGrid')) {
      $('reportKpiGrid').innerHTML = `
        <div class="kpi-box"><div class="kpi-num">${total}</div><div class="kpi-lbl">कुल रजिस्ट्रेशन</div></div>
        <div class="kpi-box green"><div class="kpi-num">${present}</div><div class="kpi-lbl">उपस्थित (Present)</div></div>
        <div class="kpi-box red"><div class="kpi-num">${absent}</div><div class="kpi-lbl">अनुपस्थित (Absent)</div></div>
        <div class="kpi-box blue"><div class="kpi-num">${sold} (${fmtMoney(rev)})</div><div class="kpi-lbl">सॉफ्टवेयर सेल</div></div>
      `;
    }

    const rows = getFilteredWorkshopReportRows();
    const wrap = $('wsReportBody');
    if (!wrap) return;
    if (!rows.length) {
      wrap.innerHTML = '<p class="muted-note">चयनित फिल्टर में कोई रिकॉर्ड नहीं मिला।</p>';
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>क्लाइंट</th><th>क्लास / वर्कशॉप</th><th>उपस्थिति</th><th>सेल / लाइसेंस</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${rows
        .map(r => `<tr>
              <td><strong>${esc(r.name)}</strong><br><span class="muted-note">${esc(r.mobile)} · ${esc(r.clientCity)}</span></td>
              <td>${esc(modeHindi(r.mode))}<br><span class="muted-note">${esc(r.city)} (${esc(fmtDateIN(r.date))})</span></td>
              <td>${statusBadge(r)}</td>
              <td>${r.purchased ? '<strong>' + fmtMoney(r.finalAmount) + '</strong><br><code>' + esc(r.licenseKey) + '</code>' : 'खरीद बाकी'}</td>
              <td class="table-actions">
                <button type="button" class="btn btn-sm btn-outline-blue" data-open-pass="${esc(r.id)}">🎫 पास</button>
                <button type="button" class="btn btn-sm btn-outline-blue" data-open-resched="${esc(r.id)}">↻ री-शेड्यूल</button>
                ${!r.purchased ? `<button type="button" class="btn btn-sm btn-primary" data-open-purch="${esc(r.id)}">💳 सेल</button>` : ''}
              </td>
            </tr>`)
        .join('')}
        </tbody>
      </table>
    `;
  }

  function renderStaffReportView() {
    const wrap = $('staffReportBody');
    if (!wrap) return;
    const totalSal = db.staff.reduce((s, x) => s + (Number(x.salary) || 0), 0);
    const totalPaid = db.staffPayments.reduce((s, x) => s + (Number(x.amount) || 0), 0);

    wrap.innerHTML = `
      <div class="kpi-grid mb-12">
        <div class="kpi-box"><div class="kpi-num">${db.staff.length}</div><div class="kpi-lbl">कुल स्टाफ</div></div>
        <div class="kpi-box blue"><div class="kpi-num">${fmtMoney(totalSal)}</div><div class="kpi-lbl">मासिक वेतन दायित्व</div></div>
        <div class="kpi-box green"><div class="kpi-num">${fmtMoney(totalPaid)}</div><div class="kpi-lbl">कुल भुगतान किया</div></div>
      </div>
      <table class="data-table">
        <thead><tr><th>स्टाफ</th><th>पद</th><th>वेतन</th><th>कुल भुगतान</th><th>शेष</th></tr></thead>
        <tbody>
          ${db.staff
        .map(s => {
          const paid = db.staffPayments
            .filter(p => p.staffId === s.id)
            .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
          return `<tr>
                <td><strong>${esc(s.name)}</strong> (${esc(s.city)})</td>
                <td>${esc(s.role)}</td>
                <td>${fmtMoney(s.salary)}</td>
                <td>${fmtMoney(paid)}</td>
                <td><strong>${fmtMoney(Math.max(0, (Number(s.salary) || 0) - paid))}</strong></td>
              </tr>`;
        })
        .join('')}
        </tbody>
      </table>
    `;
  }

  function computeNetProfit() {
    const grossSales = db.registrations
      .filter(r => r.purchased)
      .reduce((s, r) => s + (Number(r.finalAmount) || 0), 0);
    const totalComm = db.registrations
      .filter(r => r.purchased)
      .reduce((s, r) => s + (Number(r.commissionAmount) || 0), 0);
    const totalWsExp = db.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const totalStaffPay = db.staffPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    return grossSales - totalComm - totalWsExp - totalStaffPay;
  }

  function renderFinancialReportView() {
    const wrap = $('financialReportBody');
    if (!wrap) return;
    const grossSales = db.registrations
      .filter(r => r.purchased)
      .reduce((s, r) => s + (Number(r.finalAmount) || 0), 0);
    const totalComm = db.registrations
      .filter(r => r.purchased)
      .reduce((s, r) => s + (Number(r.commissionAmount) || 0), 0);
    const totalWsExp = db.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const totalStaffPay = db.staffPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const netProfit = grossSales - totalComm - totalWsExp - totalStaffPay;

    wrap.innerHTML = `
      <div class="kpi-grid mb-12">
        <div class="kpi-box blue"><div class="kpi-num">${fmtMoney(grossSales)}</div><div class="kpi-lbl">कुल सॉफ्टवेयर बिक्री</div></div>
        <div class="kpi-box red"><div class="kpi-num">${fmtMoney(totalWsExp)}</div><div class="kpi-lbl">कुल वर्कशॉप खर्च</div></div>
        <div class="kpi-box red"><div class="kpi-num">${fmtMoney(totalComm + totalStaffPay)}</div><div class="kpi-lbl">डीलर कमीशन + स्टाफ भुगतान</div></div>
        <div class="kpi-box ${netProfit >= 0 ? 'green' : 'red'}"><div class="kpi-num">${fmtMoney(netProfit)}</div><div class="kpi-lbl">शुद्ध लाभ (Net Profit)</div></div>
      </div>
      <h4 class="mt-12">पार्टनर्स के बीच शुद्ध लाभ बंटवारा</h4>
      <table class="data-table">
        <thead><tr><th>पार्टनर</th><th>हिस्सा (%)</th><th>बनता लाभ</th></tr></thead>
        <tbody>
          ${db.partners
        .map(p => `<tr>
              <td><strong>${esc(p.name)}</strong></td>
              <td>${p.sharePct}%</td>
              <td><strong>${fmtMoney(Math.round((netProfit * (Number(p.sharePct) || 0)) / 100))}</strong></td>
            </tr>`)
        .join('')}
        </tbody>
      </table>
      <h4 class="mt-12">वर्कशॉप-वार प्रदर्शन सारांश</h4>
      <table class="data-table">
        <thead><tr><th>दिनांक / शहर</th><th>पंजीकृत</th><th>उपस्थित</th><th>लाइसेंस सेल</th><th>खर्च</th></tr></thead>
        <tbody>
          ${sortedWorkshops(db.workshops)
        .map(w => {
          const regs = db.registrations.filter(r => r.workshopId === w.id);
          const pres = regs.filter(r => r.status === 'Attended').length;
          const soldAmt = regs.filter(r => r.purchased).reduce((s, r) => s + (Number(r.finalAmount) || 0), 0);
          const expAmt = db.expenses.filter(e => e.workshopId === w.id).reduce((s, e) => s + (Number(e.amount) || 0), 0);
          return `<tr>
                <td><strong>${esc(fmtDateIN(w.date))}</strong> · ${esc(w.city)} (${esc(w.mode)})</td>
                <td>${regs.length}</td>
                <td>${pres}</td>
                <td>${fmtMoney(soldAmt)}</td>
                <td>${fmtMoney(expAmt)}</td>
              </tr>`;
        })
        .join('')}
        </tbody>
      </table>
    `;
  }

  function renderLedgerReportView() {
    const wrap = $('ledgerReportBody');
    if (!wrap) return;
    const salesIn = db.registrations.filter(r => r.purchased).reduce((s, r) => s + (Number(r.finalAmount) || 0), 0);
    const ledIn = db.ledger.filter(l => l.type === 'Received').reduce((s, l) => s + (Number(l.amount) || 0), 0);
    const ledOut = db.ledger.filter(l => l.type === 'Paid').reduce((s, l) => s + (Number(l.amount) || 0), 0);
    const expOut = db.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const staffOut = db.staffPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const netCash = salesIn + ledIn - ledOut - expOut - staffOut;

    wrap.innerHTML = `
      <div class="kpi-grid mb-12">
        <div class="kpi-box green"><div class="kpi-num">${fmtMoney(salesIn + ledIn)}</div><div class="kpi-lbl">कुल आवक (Inflow)</div></div>
        <div class="kpi-box red"><div class="kpi-num">${fmtMoney(ledOut + expOut + staffOut)}</div><div class="kpi-lbl">कुल जावक (Outflow)</div></div>
        <div class="kpi-box blue"><div class="kpi-num">${fmtMoney(netCash)}</div><div class="kpi-lbl">नेट कैश बैलेंस</div></div>
      </div>
      <table class="data-table">
        <thead><tr><th>दिनांक</th><th>श्रेणी</th><th>पार्टी</th><th>प्रकार</th><th>राशि</th><th>विवरण</th></tr></thead>
        <tbody>
          ${db.ledger
        .slice()
        .reverse()
        .map(l => `<tr>
              <td>${esc(fmtDateIN(l.date))}</td>
              <td>${esc(l.category)}</td>
              <td>${esc(l.partyName)}</td>
              <td>${l.type === 'Received' ? 'प्राप्त' : 'भुगतान'}</td>
              <td><strong>${fmtMoney(l.amount)}</strong></td>
              <td>${esc(l.note || '-')}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    `;
  }

  function renderCredentialsReportView() {
    const wrap = $('adminCredentialsTableWrap');
    if (!wrap) return;
    const q = ($('credSearchInput')?.value || '').trim().toLowerCase();
    const list = db.registrations.filter(r => {
      if (!q) return true;
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.mobile || '').includes(q) ||
        (r.userId || '').toLowerCase().includes(q)
      );
    });

    wrap.innerHTML = list.length
      ? `<table class="data-table"><thead><tr><th>क्लाइंट नाम</th><th>शहर / वर्कशॉप</th><th>User ID</th><th>4-अंक PIN</th><th>ईमेल</th><th>WhatsApp शेयर</th></tr></thead><tbody>
          ${list
        .map(r => {
          const msg = encodeURIComponent(
            `नमस्ते ${r.name} जी, AI POWER ALBUM पोर्टल लॉगिन विवरण:\nUser ID: ${r.userId}\n4-Digit PIN: ${r.pin}`
          );
          return `<tr>
                <td><strong>${esc(r.name)}</strong><br><span class="muted-note">${esc(r.clientCity || '')}</span></td>
                <td>${esc(r.city)}<br><span class="muted-note">${esc(fmtDateIN(r.date))}</span></td>
                <td><code>${esc(r.userId)}</code></td>
                <td><code>${esc(r.pin)}</code></td>
                <td>${esc(r.email || '-')}</td>
                <td><a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="https://wa.me/91${esc(r.mobile)}?text=${msg}">WhatsApp भेजें</a></td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई क्लाइंट नहीं मिला।</p>';
  }

  /* ==========================================================================
     USER PORTAL, BACKUP SETTINGS, LOGIN & FORGOT PASSWORD
     ========================================================================== */
  function renderUserPortalView() {
    const notLogged = $('portalNotLoggedInBox');
    const euView = $('endUserPortalView');
    const dlrView = $('dealerPortalView');

    if (!session || session.role === 'Admin') {
      notLogged?.classList.remove('hidden');
      euView?.classList.add('hidden');
      dlrView?.classList.add('hidden');
      return;
    }

    notLogged?.classList.add('hidden');
    if (session.role === 'End User') {
      euView?.classList.remove('hidden');
      dlrView?.classList.add('hidden');
      const reg = db.registrations.find(r => r.id === session.id || r.mobile === session.mobile);
      if (!reg) return;
      if ($('euWelcomeName')) $('euWelcomeName').textContent = 'नमस्ते, ' + reg.name;
      if ($('euUserIdLabel')) $('euUserIdLabel').textContent = reg.userId;
      if ($('euPinLabel')) $('euPinLabel').textContent = reg.pin;

      if ($('euBookingsList')) {
        const ws = getWorkshopById(reg.workshopId);
        $('euBookingsList').innerHTML = `
          <div class="epass-card">
            <p><strong>कार्यक्रम:</strong> ${esc(ws ? ws.title : reg.city)} (${esc(modeHindi(reg.mode))})</p>
            <p><strong>दिनांक व समय:</strong> ${esc(fmtDateIN(reg.date))} · ${esc(reg.time)}</p>
            <p><strong>स्थान:</strong> ${esc(ws ? ws.venue : reg.city)}</p>
            <p><strong>स्थिति:</strong> ${statusBadge(reg)}</p>
            <div class="mt-8">
              <button type="button" class="btn btn-sm btn-primary" data-open-pass="${esc(reg.id)}">🎫 ई-पास खोलें / प्रिंट करें</button>
            </div>
          </div>
        `;
      }
      const swInfo = $('euSoftwareModuleCard');
      if (swInfo) {
        const dlBtn = swInfo.querySelector('a, button') || swInfo.querySelector('#euDownloadLink');
        if (dlBtn && dlBtn.tagName === 'A') dlBtn.href = db.settings.softwareUrl || '#';
      }
    } else if (session.role === 'Dealer') {
      euView?.classList.add('hidden');
      dlrView?.classList.remove('hidden');
      const d = db.dealers.find(x => x.id === session.id);
      if (!d) return;
      if ($('dlrWelcomeName')) $('dlrWelcomeName').textContent = 'नमस्ते, ' + d.name;
      if ($('dlrIdLabel')) $('dlrIdLabel').textContent = d.userId;
      if ($('dlrCityLabel')) $('dlrCityLabel').textContent = d.city;
      if ($('dlrCommLabel')) {
        $('dlrCommLabel').textContent = d.commType === 'flat' ? fmtMoney(d.commValue) + ' फिक्स' : d.commValue + '%';
      }

      const mySales = db.registrations.filter(r => r.dealerId === d.id && r.purchased);
      const earned = mySales.reduce((s, r) => s + (Number(r.commissionAmount) || 0), 0);
      const paid = db.ledger
        .filter(l => l.category === 'Dealer' && l.partyId === d.id && l.type === 'Paid')
        .reduce((s, l) => s + (Number(l.amount) || 0), 0);

      if ($('dlrKpiGrid')) {
        $('dlrKpiGrid').innerHTML = `
          <div class="kpi-box blue"><div class="kpi-num">${mySales.length}</div><div class="kpi-lbl">कुल सॉफ्टवेयर सेल</div></div>
          <div class="kpi-box green"><div class="kpi-num">${fmtMoney(earned)}</div><div class="kpi-lbl">अर्जित कमीशन</div></div>
          <div class="kpi-box red"><div class="kpi-num">${fmtMoney(paid)}</div><div class="kpi-lbl">कंपनी से प्राप्त</div></div>
          <div class="kpi-box"><div class="kpi-num">${fmtMoney(earned - paid)}</div><div class="kpi-lbl">बकाया राशि</div></div>
        `;
      }
      if ($('dlrSalesTableWrap')) {
        $('dlrSalesTableWrap').innerHTML = mySales.length
          ? `<table class="data-table"><thead><tr><th>ग्राहक</th><th>सेल मूल्य</th><th>कमीशन</th><th>लाइसेंस</th></tr></thead><tbody>
              ${mySales
            .map(r => `<tr><td>${esc(r.name)} (${esc(r.mobile)})</td><td>${fmtMoney(r.finalAmount)}</td><td><strong>${fmtMoney(r.commissionAmount)}</strong></td><td><code>${esc(r.licenseKey)}</code></td></tr>`)
            .join('')}
            </tbody></table>`
          : '<p class="muted-note">आपकी कोई सेल अभी दर्ज नहीं है।</p>';
      }
    }
  }

  function renderBackupSettingsView() {
    const s = db.settings;
    if ($('setCompanySupportName')) $('setCompanySupportName').value = s.companySupportName || '';
    if ($('setSoftwareUrl')) $('setSoftwareUrl').value = s.softwareUrl || '';
    if ($('setWhatsappNumber')) $('setWhatsappNumber').value = s.whatsappNumber || '';
    if ($('setEmailScriptUrl')) $('setEmailScriptUrl').value = s.emailScriptUrl || '';
    if ($('setSendWelcomeEmail')) $('setSendWelcomeEmail').checked = !!s.sendWelcomeEmail;
  }

  function renderLoginView() {
    if ($('forgotCompanyContactText')) {
      $('forgotCompanyContactText').textContent =
        db.settings.companySupportName + ' — WhatsApp: +' + db.settings.whatsappNumber;
    }
    if ($('forgotWhatsappBtn')) {
      const msg = encodeURIComponent('नमस्ते, मैं अपना AI POWER ALBUM पोर्टल पासवर्ड / PIN भूल गया हूँ। कृपया सहायता करें।');
      $('forgotWhatsappBtn').href = 'https://wa.me/' + db.settings.whatsappNumber + '?text=' + msg;
    }
  }

  function exportCsv(kind) {
    let headers = [];
    let rows = [];
    let filename = 'export.csv';

    if (kind === 'workshop') {
      headers = ['RegID', 'Name', 'Mobile', 'ClientCity', 'Email', 'Mode', 'WorkshopCity', 'Date', 'Status', 'Purchased', 'Amount', 'LicenseKey'];
      rows = getFilteredWorkshopReportRows().map(r => [
        r.id, r.name, r.mobile, r.clientCity, r.email, r.mode, r.city, r.date, r.status, r.purchased ? 'Yes' : 'No', r.finalAmount, r.licenseKey
      ]);
      filename = 'workshop-report.csv';
    } else if (kind === 'financial') {
      headers = ['Date', 'WorkshopCity', 'Registrations', 'Attended', 'SalesAmount', 'Expenses'];
      rows = sortedWorkshops(db.workshops).map(w => {
        const regs = db.registrations.filter(r => r.workshopId === w.id);
        return [
          w.date,
          w.city,
          regs.length,
          regs.filter(r => r.status === 'Attended').length,
          regs.filter(r => r.purchased).reduce((s, r) => s + (Number(r.finalAmount) || 0), 0),
          db.expenses.filter(e => e.workshopId === w.id).reduce((s, e) => s + (Number(e.amount) || 0), 0)
        ];
      });
      filename = 'financial-report.csv';
    }

    const csv = '\uFEFF' + [headers, ...rows].map(line => line.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    showToast('✔ CSV रिपोर्ट डाउनलोड शुरू हो गई।');
  }

  /* ==========================================================================
     EVENT BINDING & INITIALIZATION
     ========================================================================== */
  function bindEvents() {
    // Mobile Menu
    $('mobileMenuBtn')?.addEventListener('click', () => {
      $('sidebar')?.classList.toggle('open');
      $('sidebarBackdrop')?.classList.toggle('hidden');
    });
    $('sidebarBackdrop')?.addEventListener('click', closeMobileSidebar);

    // Header Actions
    $('copyClientLinkBtn')?.addEventListener('click', () => {
      const cleanUrl = window.location.href.split('#')[0] + '#dashboard';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cleanUrl).then(() => showToast('✔ क्लाइंट लिंक कॉपी हो गया!'));
      } else {
        showToast('लिंक: ' + cleanUrl, 5000);
      }
    });
    $('headerSoftwareBtn')?.addEventListener('click', () => navigateTo('software'));
    $('headerAuthBtn')?.addEventListener('click', () => {
      if (session) {
        saveSession(null);
        applyThemeAndPermissions();
        navigateTo('dashboard');
        showToast('आप सफलतापूर्वक लॉगआउट हो गए हैं।');
      } else {
        navigateTo('login');
      }
    });
    $('sidebarTopAuthBtn')?.addEventListener('click', () => {
      navigateTo(session && session.role !== 'Admin' ? 'user' : 'login');
    });
    const logoutHandler = () => {
      saveSession(null);
      applyThemeAndPermissions();
      navigateTo('dashboard');
      showToast('लॉगआउट सफल।');
    };
    $('sidebarBottomLogoutBtn')?.addEventListener('click', logoutHandler);
    $('euLogoutBtn')?.addEventListener('click', logoutHandler);
    $('dlrLogoutBtn')?.addEventListener('click', logoutHandler);

    // Carousel Controls
    $('slidePrevBtn')?.addEventListener('click', () => showSlide(currentSlideIdx - 1));
    $('slideNextBtn')?.addEventListener('click', () => showSlide(currentSlideIdx + 1));
    $('slidePlayPauseBtn')?.addEventListener('click', () => {
      slidePlaying = !slidePlaying;
      $('slidePlayPauseBtn').textContent = slidePlaying ? '⏸ रोकें' : '▶ चलाएं';
      if (slidePlaying) startCarouselTimer();
      else clearInterval(slideInterval);
    });
    document.querySelectorAll('#dashSlideTabs [data-slide]').forEach(btn => {
      btn.addEventListener('click', () => showSlide(Number(btn.getAttribute('data-slide'))));
    });

    // Workshop List Filters
    document.querySelectorAll('[data-ws-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        wsListFilter = btn.getAttribute('data-ws-filter') || 'all';
        document.querySelectorAll('[data-ws-filter]').forEach(b => b.classList.toggle('active', b === btn));
        renderWorkshopsView();
      });
    });
    $('wsOrganizerFilter')?.addEventListener('change', renderWorkshopsView);
    $('wsCityFilter')?.addEventListener('change', renderWorkshopsView);

    // Registration Form Cascades, Validation & Submit
    $('regMobile')?.addEventListener('input', validateMobileLive);
    $('regMobile')?.addEventListener('blur', validateMobileLive);
    $('regenPinBtn')?.addEventListener('click', () => {
      if ($('regAutoPinPreview')) $('regAutoPinPreview').value = gen4DigitPin();
    });
    $('regMode')?.addEventListener('change', () => syncRegistrationDropdowns(null));
    $('regWorkshopCity')?.addEventListener('change', () => syncRegistrationDropdowns(null));
    $('regDate')?.addEventListener('change', () => syncRegistrationDropdowns(null));
    $('regTime')?.addEventListener('change', updateSelectedWorkshopSummary);
    $('clientRegistrationForm')?.addEventListener('submit', handleRegistrationSubmit);

    // Help / Request Form
    $('helpSuggestionForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.helpRequests.push({
        id: nextId('HLP', db.helpRequests),
        name: $('helpName').value.trim(),
        mobile: $('helpMobile').value.trim(),
        type: $('helpType').value,
        city: $('helpCity').value.trim(),
        message: $('helpMessage').value.trim(),
        status: 'Pending',
        createdAt: new Date().toISOString()
      });
      saveDB();
      $('helpSuggestionForm').reset();
      renderHelpView();
      showToast('✔ आपका अनुरोध/सुझाव सफलतापूर्वक दर्ज हो गया।');
    });
    $('helpWhatsappBtn')?.addEventListener('click', () => {
      const msg = encodeURIComponent(
        `सहायता अनुरोध (${$('helpType')?.value || 'Support'}):\nनाम: ${$('helpName')?.value || '-'}\nमोबाइल: ${$('helpMobile')?.value || '-'}\nशहर: ${$('helpCity')?.value || '-'}\nसंदेश: ${$('helpMessage')?.value || ''}`
      );
      window.open('https://wa.me/' + db.settings.whatsappNumber + '?text=' + msg, '_blank');
    });

    // Attendance Geo Check-in
    $('geoCheckinBtn')?.addEventListener('click', () => performGeoCheckin(false));
    $('geoSimulateBtn')?.addEventListener('click', () => performGeoCheckin(true));
    $('attWorkshopSelect')?.addEventListener('change', renderAttendanceTable);
    $('attSearchInput')?.addEventListener('input', renderAttendanceTable);

    // Modals Close & Submit
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mId = btn.getAttribute('data-close-modal');
        $(mId)?.classList.add('hidden');
      });
    });
    $('passPrintBtn')?.addEventListener('click', () => window.print());
    $('passWhatsappBtn')?.addEventListener('click', () => {
      const reg = db.registrations.find(r => r.id === activePassRegId);
      if (!reg) return;
      const ws = getWorkshopById(reg.workshopId);
      const txt = encodeURIComponent(
        `AI POWER ALBUM एंट्री पास (${reg.id})\nनाम: ${reg.name}\nUser ID: ${reg.userId} | PIN: ${reg.pin}\nकार्यक्रम: ${ws ? ws.title : reg.city}\nदिनांक: ${fmtDateIN(reg.date)} (${reg.time})`
      );
      window.open('https://wa.me/91' + reg.mobile + '?text=' + txt, '_blank');
    });

    $('rescheduleForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const reg = db.registrations.find(r => r.id === $('reschedRegId').value);
      const targetWs = getWorkshopById($('reschedTargetWs').value);
      if (!reg || !targetWs) return;
      reg.rescheduledFrom = reg.city + ' (' + fmtDateIN(reg.date) + ')';
      reg.workshopId = targetWs.id;
      reg.mode = targetWs.mode;
      reg.city = targetWs.city;
      reg.date = targetWs.date;
      reg.time = targetWs.time;
      reg.status = 'Rescheduled';
      reg.note = ($('reschedNote')?.value || '').trim();
      saveDB();
      $('rescheduleModal')?.classList.add('hidden');
      renderCurrentView();
      showToast('✔ क्लाइंट को नई वर्कशॉप में सफलतापूर्वक शिफ्ट किया गया।');
    });

    $('purchApplyWorkshopOffer')?.addEventListener('change', () => syncPurchaseModalPreview(true));
    document.querySelectorAll('input[name="purchBonusChoice"]').forEach(r => {
      r.addEventListener('change', () => syncPurchaseModalPreview(true));
    });
    $('purchDealerId')?.addEventListener('change', () => syncPurchaseModalPreview(false));
    $('purchFinalAmount')?.addEventListener('input', () => syncPurchaseModalPreview(false));

    $('purchaseForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const reg = db.registrations.find(r => r.id === $('purchRegId').value);
      if (!reg) return;
      const amt = Number($('purchFinalAmount').value) || 0;
      const dlrId = $('purchDealerId').value || '';
      const bonus = getSelectedRadio('purchBonusChoice');
      reg.purchased = true;
      reg.finalAmount = amt;
      reg.payMode = $('purchPayMode').value;
      reg.dealerId = dlrId;
      reg.commissionAmount = computeDealerCommission(dlrId, amt);
      reg.licenseKey = $('purchLicenseKey').value.trim();
      reg.offerAppliedSummary =
        ($('purchApplyWorkshopOffer')?.checked ? 'ऑफर 1 + ' : '') +
        (bonus === 'early_entry' ? 'ऑफर 2 (फर्स्ट एंट्री)' : bonus === 'first_booking' ? 'ऑफर 3 (फर्स्ट बुकिंग)' : 'स्टैंडर्ड');
      saveDB();
      $('purchaseModal')?.classList.add('hidden');
      renderCurrentView();
      showToast('✔ सॉफ्टवेयर लाइसेंस सेल सफलतापूर्वक दर्ज हो गई।');
    });

    // Direct Sale View Form
    $('dsRegId')?.addEventListener('change', () => syncDirectSalePricing('auto'));
    $('dsApplyOffer')?.addEventListener('change', () => syncDirectSalePricing(true));
    document.querySelectorAll('input[name="dsBonusChoice"]').forEach(r => {
      r.addEventListener('change', () => syncDirectSalePricing(true));
    });
    $('directSaleForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const reg = db.registrations.find(r => r.id === $('dsRegId').value);
      if (!reg) {
        showToast('कृपया वैध ग्राहक चुनें।');
        return;
      }
      const amt = Number($('dsAmount').value) || 0;
      const dlrId = $('dsDealerId').value || '';
      const bonus = getSelectedRadio('dsBonusChoice');
      reg.purchased = true;
      reg.finalAmount = amt;
      reg.payMode = $('dsPayMode').value;
      reg.dealerId = dlrId;
      reg.commissionAmount = computeDealerCommission(dlrId, amt);
      reg.licenseKey = $('dsLicenseKey').value.trim();
      reg.offerAppliedSummary =
        ($('dsApplyOffer')?.checked ? 'ऑफर 1 + ' : '') +
        (bonus === 'early_entry' ? 'ऑफर 2 (फर्स्ट एंट्री)' : bonus === 'first_booking' ? 'ऑफर 3 (फर्स्ट बुकिंग)' : 'स्टैंडर्ड');
      saveDB();
      $('dsLicenseKey').value = 'SD-AI-2026-' + gen4DigitPin();
      renderTxSaleView();
      showToast('✔ डायरेक्ट लाइसेंस सेल दर्ज हो गई।');
    });

    // Money Received / Paid Form
    $('mtxCategory')?.addEventListener('change', populateLedgerParties);
    $('moneyTxForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const sel = $('mtxPartyId');
      const partyName = sel && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex].textContent : 'सामान्य';
      db.ledger.push({
        id: nextId('LED', db.ledger),
        category: $('mtxCategory').value,
        partyId: sel ? sel.value : 'GENERAL',
        partyName,
        type: $('mtxType').value,
        amount: Number($('mtxAmount').value) || 0,
        date: $('mtxDate').value,
        mode: $('mtxMode').value,
        note: $('mtxNote').value.trim()
      });
      saveDB();
      $('moneyTxForm').reset();
      renderTxReceivedView();
      showToast('✔ लेनदेन खाते में सेव हो गया।');
    });

    // Expense Entry Form
    $('adminExpenseEntryForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.expenses.push({
        id: nextId('EXP', db.expenses),
        workshopId: $('expWorkshopId').value,
        headId: $('expHeadId').value,
        amount: Number($('expAmount').value) || 0,
        date: $('expDate').value,
        paidBy: $('expPaidBy').value,
        note: $('expNote').value.trim()
      });
      saveDB();
      $('adminExpenseEntryForm').reset();
      renderTxExpenseView();
      showToast('✔ वर्कशॉप खर्च दर्ज हो गया।');
    });

    // Staff Payment Form
    $('staffPaymentForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.staffPayments.push({
        id: nextId('SP', db.staffPayments),
        staffId: $('spStaffId').value,
        type: $('spType').value,
        amount: Number($('spAmount').value) || 0,
        date: $('spDate').value,
        mode: $('spMode').value,
        note: $('spNote').value.trim()
      });
      saveDB();
      $('staffPaymentForm').reset();
      renderTxStaffView();
      showToast('✔ स्टाफ भुगतान सेव हो गया।');
    });

    // Admin Workshop Master Form
    $('wsLatLngPaste')?.addEventListener('change', () => {
      const m = $('wsLatLngPaste').value.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
      if (m) {
        $('wsLat').value = m[1];
        $('wsLng').value = m[2];
        showToast('✔ Coordinates ऑटो-फिल हो गए!');
      }
    });
    $('wsFillMyLocationBtn')?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        showToast('ब्राउज़र में GPS उपलब्ध नहीं है।');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        pos => {
          $('wsLat').value = pos.coords.latitude.toFixed(6);
          $('wsLng').value = pos.coords.longitude.toFixed(6);
          showToast('✔ वर्तमान लोकेशन Lat/Lng में भर दी गई।');
        },
        () => showToast('लोकेशन की अनुमति नहीं मिली।')
      );
    });
    // Admin Category Master Form
    $('adminCategoryForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = ($('catName')?.value || '').trim();
      if (!name) return;
      db.categories.push({
        id: nextId('CAT', db.categories),
        name,
        mode: $('catMode').value,
        enabled: !!$('catEnabled').checked,
        allowDeveloper: !!$('catAllowDev').checked,
        allowDealer: !!$('catAllowDealer').checked
      });
      saveDB();
      $('adminCategoryForm').reset();
      if ($('catEnabled')) $('catEnabled').checked = true;
      if ($('catAllowDev')) $('catAllowDev').checked = true;
      if ($('catAllowDealer')) $('catAllowDealer').checked = true;
      renderAdminCategoryView();
      showToast('✔ नई वर्कशॉप कैटेगरी जुड़ गई।');
    });

    $('wsCategoryId')?.addEventListener('change', syncWorkshopCategoryCompat);
    $('wsMode')?.addEventListener('change', () => {
      const m = $('wsMode')?.value;
      const match = (db.categories || []).find(c => c.mode === m && c.enabled !== false) || (db.categories || []).find(c => c.mode === m);
      if (match && $('wsCategoryId')) {
        $('wsCategoryId').value = match.id;
        syncWorkshopCategoryCompat();
      }
    });

    $('resetWsFormBtn')?.addEventListener('click', () => {
      $('adminWorkshopForm')?.reset();
      $('editWsId').value = '';
      $('wsFormHeading').textContent = 'नई क्लास / वर्कशॉप जोड़ें';
      syncWorkshopCategoryCompat();
    });
    $('adminWorkshopForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = $('editWsId').value.trim();
      const catId = $('wsCategoryId')?.value || ($('wsMode').value === 'Online' ? 'CAT-ONLINE' : 'CAT-OFFLINE');
      const rec = {
        id: editId || nextId('WS', db.workshops),
        categoryId: catId,
        mode: $('wsMode').value,
        organizerType: $('wsOrganizerType').value,
        organizerName: $('wsOrganizerName').value.trim(),
        contactNo: $('wsContactNo').value.trim(),
        title: $('wsTitle').value.trim(),
        city: $('wsCity').value.trim(),
        duration: $('wsDuration').value.trim(),
        venue: $('wsVenue').value.trim(),
        date: $('wsDate').value,
        time: $('wsTime').value.trim(),
        lat: Number($('wsLat').value) || 22.0797,
        lng: Number($('wsLng').value) || 82.1409,
        radiusMeters: Number($('wsRadius').value) || 250,
        capacity: Number($('wsCapacity').value) || 100,
        status: $('wsStatus').value
      };
      if (editId) {
        const idx = db.workshops.findIndex(w => w.id === editId);
        if (idx >= 0) db.workshops[idx] = rec;
      } else {
        db.workshops.push(rec);
      }
      saveDB();
      $('resetWsFormBtn')?.click();
      renderAdminWorkshopsView();
      showToast('✔ क्लास/वर्कशॉप मास्टर अपडेट हो गया।');
    });

    // Admin Expense Head Form
    $('adminExpenseHeadForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const nm = $('newExpHeadName').value.trim();
      if (!nm) return;
      db.expenseHeads.push({ id: nextId('EH', db.expenseHeads), name: nm });
      saveDB();
      $('newExpHeadName').value = '';
      renderAdminExpHeadView();
      showToast('✔ नया खर्च शीर्षक जुड़ गया।');
    });

    // Admin Pricing Form
    [
      'priceMrp',
      'priceDiscountName',
      'priceDiscountBadge',
      'priceDiscountPct',
      'offerEnabled',
      'offerTitle',
      'offerExtraType',
      'offerExtraValue',
      'offerEarlyEnabled',
      'offerEarlyTitle',
      'offerEarlyCount',
      'offerEarlyType',
      'offerEarlyValue',
      'offerFirstBookEnabled',
      'offerFirstBookTitle',
      'offerFirstBookCount',
      'offerFirstBookType',
      'offerFirstBookValue',
      'offer4Enabled',
      'offer4Title',
      'offer5Enabled',
      'offer5Title',
      'offer5Type',
      'offer5Value',
      'offerNote'
    ].forEach(id => {
      $(id)?.addEventListener('input', updatePricingPreview);
      $(id)?.addEventListener('change', updatePricingPreview);
    });
    $('adminPricingForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.pricing = {
        mrp: Number($('priceMrp').value) || 0,
        discountName: ($('priceDiscountName').value || 'सामान्य डिस्काउंट').trim(),
        discountBadge: ($('priceDiscountBadge')?.value || '').trim(),
        discountPct: Number($('priceDiscountPct').value) || 0,
        offerEnabled: !!$('offerEnabled').checked,
        offerTitle: $('offerTitle').value.trim(),
        offerExtraType: $('offerExtraType').value,
        offerExtraValue: Number($('offerExtraValue').value) || 0,
        offerEarlyEnabled: !!$('offerEarlyEnabled').checked,
        offerEarlyTitle: $('offerEarlyTitle').value.trim(),
        offerEarlyCount: Math.max(1, Number($('offerEarlyCount').value) || 1),
        offerEarlyType: $('offerEarlyType').value,
        offerEarlyValue: Number($('offerEarlyValue').value) || 0,
        offerFirstBookEnabled: !!$('offerFirstBookEnabled').checked,
        offerFirstBookTitle: $('offerFirstBookTitle').value.trim(),
        offerFirstBookCount: Math.max(1, Number($('offerFirstBookCount').value) || 1),
        offerFirstBookType: $('offerFirstBookType').value,
        offerFirstBookValue: Number($('offerFirstBookValue').value) || 0,
        offer4Enabled: !!$('offer4Enabled')?.checked,
        offer4Title: ($('offer4Title')?.value || '').trim(),
        offer5Enabled: !!$('offer5Enabled')?.checked,
        offer5Title: ($('offer5Title')?.value || '').trim(),
        offer5Type: $('offer5Type')?.value || 'none',
        offer5Value: Number($('offer5Value')?.value) || 0,
        offerNote: $('offerNote').value.trim()
      };
      saveDB();
      updatePricingPreview();
      showToast('✔ सॉफ्टवेयर प्राइसिंग व 5-स्तरीय ऑफर अपडेट हो गया।');
    });

    // Admin Dealer Form
    $('adminDealerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.dealers.push({
        id: nextId('DLR', db.dealers),
        name: $('dealerName').value.trim(),
        city: $('dealerCity').value.trim(),
        mobile: $('dealerMobile').value.trim(),
        email: $('dealerEmail').value.trim(),
        userId: $('dealerUserId').value.trim(),
        password: $('dealerPassword').value.trim() || gen4DigitPin(),
        commType: $('dealerCommType').value,
        commValue: Number($('dealerCommValue').value) || 0,
        target: Number($('dealerTarget').value) || 10
      });
      saveDB();
      $('adminDealerForm').reset();
      renderAdminDealersView();
      showToast('✔ नया डीलर जुड़ गया।');
    });

    // Admin Partner Form
    $('adminPartnerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.partners.push({
        id: nextId('PRT', db.partners),
        name: $('partnerName').value.trim(),
        mobile: $('partnerMobile').value.trim(),
        sharePct: Number($('partnerSharePct').value) || 0,
        roleNote: $('partnerRoleNote').value.trim()
      });
      saveDB();
      $('adminPartnerForm').reset();
      renderAdminPartnersView();
      showToast('✔ नया पार्टनर जुड़ गया।');
    });

    // Admin Staff Form
    $('adminStaffForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.staff.push({
        id: nextId('STF', db.staff),
        name: $('staffName').value.trim(),
        mobile: $('staffMobile').value.trim(),
        role: $('staffRole').value.trim(),
        salary: Number($('staffSalary').value) || 0,
        city: $('staffCity').value.trim()
      });
      saveDB();
      $('adminStaffForm').reset();
      renderAdminStaffView();
      showToast('✔ नया स्टाफ सदस्य जुड़ गया।');
    });

    // Admin User Create Form
    $('adminCreateUserForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const uid = $('newAdminId').value.trim();
      if (db.admins.some(a => a.userId.toLowerCase() === uid.toLowerCase())) {
        showToast('यह User ID पहले से मौजूद है।');
        return;
      }
      db.admins.push({
        id: nextId('ADM', db.admins),
        name: $('newAdminName').value.trim(),
        userId: uid,
        password: $('newAdminPass').value.trim(),
        role: $('newAdminRole').value || 'Admin',
        city: $('newAdminCity').value.trim()
      });
      saveDB();
      $('adminCreateUserForm').reset();
      renderAdminUsersView();
      showToast('✔ नया एडमिन यूज़र तैयार हो गया।');
    });

    // Permissions Matrix Save
    $('saveRolePermissionsBtn')?.addEventListener('click', () => {
      document.querySelectorAll('.perm-check').forEach(chk => {
        const role = chk.getAttribute('data-perm-role');
        const key = chk.getAttribute('data-perm-key');
        if (!db.rolePermissions[role]) db.rolePermissions[role] = {};
        db.rolePermissions[role][key] = !!chk.checked;
      });
      saveDB();
      applyThemeAndPermissions();
      showToast('✔ रोल परमिशन सफलतापूर्वक सेव हो गईं।');
    });

    // Report Filters & Search
    document.querySelectorAll('#wsReportSubtabs [data-wrtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        wrSubTab = btn.getAttribute('data-wrtab') || 'all';
        document.querySelectorAll('#wsReportSubtabs [data-wrtab]').forEach(b => b.classList.toggle('active', b === btn));
        renderWorkshopReportView();
      });
    });
    $('repSearchInput')?.addEventListener('input', renderWorkshopReportView);
    $('repModeFilter')?.addEventListener('change', renderWorkshopReportView);
    $('repWorkshopFilter')?.addEventListener('change', renderWorkshopReportView);
    $('credSearchInput')?.addEventListener('input', renderCredentialsReportView);

    // Settings, Backup & Restore
    $('adminSettingsForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.settings = {
        companySupportName: $('setCompanySupportName').value.trim(),
        softwareUrl: $('setSoftwareUrl').value.trim(),
        whatsappNumber: $('setWhatsappNumber').value.trim(),
        emailScriptUrl: $('setEmailScriptUrl').value.trim(),
        sendWelcomeEmail: !!$('setSendWelcomeEmail').checked
      };
      saveDB();
      showToast('✔ सेटिंग्स सेव हो गईं।');
    });

    $('exportJsonBackupBtn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ai-power-album-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      showToast('✔ JSON बैकअप डाउनलोड शुरू।');
    });

    $('importJsonBackupInput')?.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          db = migrateDB(parsed);
          saveDB(db);
          applyThemeAndPermissions();
          renderCurrentView();
          showToast('✔ बैकअप सफलतापूर्वक रीस्टोर हो गया!');
        } catch (err) {
          showToast('अमान्य JSON बैकअप फ़ाइल।');
        }
      };
      reader.readAsText(file);
    });

    $('restoreSampleDataBtn')?.addEventListener('click', () => {
      db = createDefaultData();
      saveDB(db);
      applyThemeAndPermissions();
      renderCurrentView();
      showToast('✔ सैंपल डेटा रीस्टोर हो गया।');
    });

    $('clearDemoDataBtn')?.addEventListener('click', () => {
      db.registrations = [];
      db.expenses = [];
      db.staffPayments = [];
      db.ledger = [];
      db.helpRequests = [];
      saveDB(db);
      renderCurrentView();
      showToast('✔ क्लाइंट व लेनदेन डेटा साफ कर दिया गया।');
    });

    // Login Mode Tabs & Forms
    document.querySelectorAll('#loginModeTabs [data-ltab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-ltab');
        document.querySelectorAll('#loginModeTabs [data-ltab]').forEach(b => b.classList.toggle('active', b === btn));
        $('userPortalLoginForm')?.classList.toggle('hidden', t !== 'portal');
        $('adminLoginForm')?.classList.toggle('hidden', t !== 'admin');
      });
    });

    $('userPortalLoginForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const uid = $('portalUserId').value.trim();
      const pwd = $('portalPassword').value.trim();
      const errBox = $('portalLoginError');
      errBox?.classList.add('hidden');

      const dlr = db.dealers.find(d => d.userId.toLowerCase() === uid.toLowerCase() && String(d.password) === pwd);
      if (dlr) {
        saveSession({ role: 'Dealer', id: dlr.id, userId: dlr.userId, name: dlr.name });
        applyThemeAndPermissions();
        navigateTo('user');
        showToast('✔ डीलर लॉगिन सफल: ' + dlr.name);
        return;
      }

      const eu = db.registrations.find(
        r => (r.userId === uid || r.mobile === uid) && String(r.pin) === pwd
      );
      if (eu) {
        saveSession({ role: 'End User', id: eu.id, userId: eu.userId, mobile: eu.mobile, name: eu.name });
        applyThemeAndPermissions();
        navigateTo('user');
        showToast('✔ मेंबर लॉगिन सफल: ' + eu.name);
        return;
      }

      const adm = db.admins.find(
        a => String(a.userId || a.username || '').toLowerCase() === uid.toLowerCase() && String(a.password) === pwd
      );
      if (adm) {
        saveSession({ role: 'Admin', id: adm.id, userId: adm.userId, name: adm.name });
        applyThemeAndPermissions();
        navigateTo('dashboard');
        showToast('✔ एडमिन लॉगिन सफल: ' + adm.name);
        return;
      }

      if (errBox) {
        errBox.textContent = 'गलत यूज़र ID या पासवर्ड/PIN! कृपया पुनः जाँचें।';
        errBox.classList.remove('hidden');
      }
    });

    $('adminLoginForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const uid = $('loginUserId').value.trim();
      const pwd = $('loginPassword').value.trim();
      const errBox = $('loginErrorMsg');
      errBox?.classList.add('hidden');

      const adm = db.admins.find(
        a => String(a.userId || a.username || '').toLowerCase() === uid.toLowerCase() && String(a.password) === pwd
      );
      if (adm) {
        saveSession({ role: 'Admin', id: adm.id, userId: adm.userId, name: adm.name });
        applyThemeAndPermissions();
        navigateTo('dashboard');
        showToast('✔ एडमिन लॉगिन सफल: ' + adm.name);
        return;
      }

      if (errBox) {
        errBox.textContent = 'गलत एडमिन ID या पासवर्ड!';
        errBox.classList.remove('hidden');
      }
    });

    // Change Password / PIN in User Portal
    $('euChangePinForm')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!session || session.role !== 'End User') return;
      const reg = db.registrations.find(r => r.id === session.id);
      if (!reg) return;
      const oldP = $('euOldPin').value.trim();
      const newP = $('euNewPin').value.trim();
      const confP = $('euConfirmPin').value.trim();
      if (String(reg.pin) !== oldP) {
        showToast('पुराना PIN गलत है।');
        return;
      }
      if (!/^\d{4}$/.test(newP) || newP !== confP) {
        showToast('नया PIN ठीक 4 अंकों का होना चाहिए और दोनों बॉक्स में समान होना चाहिए।');
        return;
      }
      reg.pin = newP;
      saveDB();
      $('euChangePinForm').reset();
      renderUserPortalView();
      showToast('✔ आपका 4-अंक PIN सफलतापूर्वक बदल गया।');
    });

    $('dlrChangePassForm')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!session || session.role !== 'Dealer') return;
      const d = db.dealers.find(x => x.id === session.id);
      if (!d) return;
      const oldP = $('dlrOldPass').value.trim();
      const newP = $('dlrNewPass').value.trim();
      const confP = $('dlrConfirmPass').value.trim();
      if (String(d.password) !== oldP) {
        showToast('पुराना पासवर्ड गलत है।');
        return;
      }
      if (newP.length < 4 || newP !== confP) {
        showToast('नया पासवर्ड कम से कम 4 अक्षर/अंक का और दोनों बॉक्स में समान होना चाहिए।');
        return;
      }
      d.password = newP;
      saveDB();
      $('dlrChangePassForm').reset();
      showToast('✔ डीलर पासवर्ड सफलतापूर्वक बदल गया।');
    });

    // Forgot Password Box & Email Dispatch
    $('forgotPasswordBtn')?.addEventListener('click', () => {
      $('forgotPasswordBox')?.classList.toggle('hidden');
    });
    $('forgotWhatsappBtn')?.addEventListener('click', () => {
      const msg = encodeURIComponent('नमस्ते, मैं अपना AI POWER ALBUM पोर्टल पासवर्ड / PIN भूल गया हूँ। कृपया सहायता करें।');
      window.open('https://wa.me/' + db.settings.whatsappNumber + '?text=' + msg, '_blank');
    });
    $('forgotSendEmailBtn')?.addEventListener('click', () => {
      const q = ($('forgotLookupInput')?.value || '').trim().toLowerCase();
      const status = $('forgotEmailStatus');
      if (!status) return;
      status.classList.remove('hidden', 'alert-success', 'alert-danger');

      if (!q) {
        status.className = 'status-box alert-danger';
        status.textContent = 'कृपया अपना मोबाइल नंबर, User ID या ईमेल दर्ज करें।';
        return;
      }

      const dlr = db.dealers.find(d => d.mobile === q || d.userId.toLowerCase() === q || (d.email || '').toLowerCase() === q);
      const reg = db.registrations.find(r => r.mobile === q || r.userId.toLowerCase() === q || (r.email || '').toLowerCase() === q);
      const found = dlr
        ? { name: dlr.name, email: dlr.email, userId: dlr.userId, pin: dlr.password }
        : reg
          ? { name: reg.name, email: reg.email, userId: reg.userId, pin: reg.pin }
          : null;

      if (!found || !found.email) {
        status.className = 'status-box alert-danger';
        status.textContent = 'आपके खाते में ईमेल ID नहीं मिली। कृपया नीचे दिए गए कंपनी WhatsApp नंबर पर संपर्क करें।';
        return;
      }
      if (!db.settings.emailScriptUrl) {
        status.className = 'status-box alert-warning';
        status.textContent = 'ऑटो ईमेल सेवा अभी सेट नहीं है। कृपया कंपनी WhatsApp से अपना PIN प्राप्त करें।';
        return;
      }

      sendAppsScriptEmail({
        type: 'forgot',
        email: found.email,
        name: found.name,
        userId: found.userId,
        pin: found.pin,
        companyName: db.settings.companySupportName
      }).then(() => {
        status.className = 'status-box alert-success';
        status.textContent = '✔ आपके रजिस्टर्ड ईमेल (' + found.email + ') पर पासवर्ड भेजने का अनुरोध भेजा गया है।';
      });
    });

    // Global Delegated Click Listener (Sidebar, Jump, Accordions, Table Actions, CSV, Print)
    document.addEventListener('click', e => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const viewBtn = target.closest('[data-view]');
      if (viewBtn) {
        navigateTo(viewBtn.getAttribute('data-view'));
        return;
      }

      const jumpBtn = target.closest('[data-jump]');
      if (jumpBtn) {
        navigateTo(jumpBtn.getAttribute('data-jump'));
        return;
      }

      const accBtn = target.closest('[data-toggle-group]');
      if (accBtn) {
        const gName = accBtn.getAttribute('data-toggle-group');
        const grp = document.querySelector(`.nav-group[data-group="${gName}"]`);
        grp?.classList.toggle('collapsed');
        return;
      }

      const selectWsBtn = target.closest('[data-select-ws]');
      if (selectWsBtn) {
        const ws = getWorkshopById(selectWsBtn.getAttribute('data-select-ws'));
        navigateTo('registration');
        syncRegistrationView(ws);
        setTimeout(() => $('regName')?.focus(), 80);
        return;
      }

      const passBtn = target.closest('[data-open-pass]');
      if (passBtn) {
        openPassModal(passBtn.getAttribute('data-open-pass'));
        return;
      }

      const reschedBtn = target.closest('[data-open-resched]');
      if (reschedBtn) {
        openRescheduleModal(reschedBtn.getAttribute('data-open-resched'));
        return;
      }

      const purchBtn = target.closest('[data-open-purch]');
      if (purchBtn) {
        openPurchaseModal(purchBtn.getAttribute('data-open-purch'));
        return;
      }

      const attBtn = target.closest('[data-mark-att]');
      if (attBtn) {
        const [id, st] = (attBtn.getAttribute('data-mark-att') || '').split(':');
        const reg = db.registrations.find(r => r.id === id);
        if (reg && st) {
          reg.status = st;
          reg.attendanceMethod = 'Admin Desk';
          reg.checkinAt = new Date().toISOString();
          saveDB();
          renderAttendanceTable();
          showToast('✔ उपस्थिति अपडेट हो गई: ' + st);
        }
        return;
      }

      const togHelp = target.closest('[data-toggle-help]');
      if (togHelp) {
        const h = db.helpRequests.find(x => x.id === togHelp.getAttribute('data-toggle-help'));
        if (h) {
          h.status = h.status === 'Pending' ? 'Resolved' : 'Pending';
          saveDB();
          renderHelpView();
        }
        return;
      }

      const togCatEn = target.closest('[data-toggle-cat-enabled]');
      if (togCatEn) {
        const c = (db.categories || []).find(x => x.id === togCatEn.getAttribute('data-toggle-cat-enabled'));
        if (c) {
          c.enabled = c.enabled === false;
          saveDB();
          renderAdminCategoryView();
          showToast(c.name + ': ' + (c.enabled ? 'ON (चालू)' : 'OFF (बंद)'));
        }
        return;
      }

      const togCatDev = target.closest('[data-toggle-cat-dev]');
      if (togCatDev) {
        const c = (db.categories || []).find(x => x.id === togCatDev.getAttribute('data-toggle-cat-dev'));
        if (c) {
          c.allowDeveloper = c.allowDeveloper === false;
          saveDB();
          renderAdminCategoryView();
          showToast('डेवलपर आयोजक: ' + (c.allowDeveloper ? 'ON' : 'OFF'));
        }
        return;
      }

      const togCatDlr = target.closest('[data-toggle-cat-dealer]');
      if (togCatDlr) {
        const c = (db.categories || []).find(x => x.id === togCatDlr.getAttribute('data-toggle-cat-dealer'));
        if (c) {
          c.allowDealer = c.allowDealer === false;
          saveDB();
          renderAdminCategoryView();
          showToast('डीलर आयोजक: ' + (c.allowDealer ? 'ON' : 'OFF'));
        }
        return;
      }

      const delCatBtn = target.closest('[data-del-cat]');
      if (delCatBtn) {
        const id = delCatBtn.getAttribute('data-del-cat');
        db.categories = (db.categories || []).filter(c => c.id !== id);
        saveDB();
        renderAdminCategoryView();
        showToast('कैटेगरी हटाई गई।');
        return;
      }

      const editWsBtn = target.closest('[data-edit-ws]');
      if (editWsBtn) {
        loadWorkshopIntoForm(editWsBtn.getAttribute('data-edit-ws'));
        return;
      }

      const delWsBtn = target.closest('[data-del-ws]');
      if (delWsBtn) {
        const id = delWsBtn.getAttribute('data-del-ws');
        db.workshops = db.workshops.filter(w => w.id !== id);
        saveDB();
        renderAdminWorkshopsView();
        showToast('वर्कशॉप हटाई गई।');
        return;
      }

      const delExpBtn = target.closest('[data-del-expense]');
      if (delExpBtn) {
        const id = delExpBtn.getAttribute('data-del-expense');
        db.expenses = db.expenses.filter(ex => ex.id !== id);
        saveDB();
        renderTxExpenseView();
        return;
      }

      const delHeadBtn = target.closest('[data-del-exphead]');
      if (delHeadBtn) {
        const id = delHeadBtn.getAttribute('data-del-exphead');
        db.expenseHeads = db.expenseHeads.filter(h => h.id !== id);
        saveDB();
        renderAdminExpHeadView();
        return;
      }

      const delPrtBtn = target.closest('[data-del-partner]');
      if (delPrtBtn) {
        const id = delPrtBtn.getAttribute('data-del-partner');
        db.partners = db.partners.filter(p => p.id !== id);
        saveDB();
        renderAdminPartnersView();
        return;
      }

      const delAdmBtn = target.closest('[data-del-admin]');
      if (delAdmBtn) {
        const id = delAdmBtn.getAttribute('data-del-admin');
        if (db.admins.length > 1) {
          db.admins = db.admins.filter(a => a.id !== id);
          saveDB();
          renderAdminUsersView();
        }
        return;
      }

      const csvBtn = target.closest('[data-export-csv]');
      if (csvBtn) {
        exportCsv(csvBtn.getAttribute('data-export-csv'));
        return;
      }

      if (target.closest('[data-print]')) {
        window.print();
      }
    });

    window.addEventListener('hashchange', () => {
      const h = (window.location.hash || '').replace(/^#/, '');
      if (h && h !== currentView) navigateTo(h, true);
    });
  }

  function init() {
    applyThemeAndPermissions();
    bindEvents();
    startCarouselTimer();
    const initialHash = (window.location.hash || '').replace(/^#/, '');
    navigateTo(initialHash || 'dashboard', true);
    try {
      bindEvents();
    } catch (e) {
      console.error('bindEvents error:', e);
    }
    try {
      applyThemeAndPermissions();
      startCarouselTimer();
      const initialHash = (window.location.hash || '').replace(/^#/, '');
      navigateTo(initialHash || 'dashboard', true);
    } catch (e) {
      console.error('init render error:', e);
    }
    document.body.setAttribute('data-js-ready', '1');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
