/* ==========================================================================
   AI POWER ALBUM — Workshop, Class & Dealer Management Portal (app.js)
   Pure Vanilla JS (Works offline via file:/// or hosted HTTP/HTTPS)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'ai_power_album_workshop_db_v3';
  const LEGACY_KEYS = ['ai_power_album_workshop_db_v2', 'ai_power_album_workshop_db_v1'];
  const SESSION_KEY = 'ai_power_album_session_v3';
  const MAINT_SNAPSHOT_KEY = 'ai_power_album_maint_snapshot_v1';
  const FOLLOWUPS_BACKUP_KEY = 'ai_power_followups_backup_v1';
  let _localStorageQuotaWarned = false;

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
    'm-category': 'view_m_category',
    'm-workshop': 'view_m_workshop',
    'm-regmaster': 'view_m_regmaster',
    'm-price': 'view_m_price',
    'm-partner': 'view_m_partner',
    'm-staff': 'view_m_staff',
    'm-datasource': 'view_m_datasource',
    'm-admin': 'view_m_admin',
    'm-member': 'view_m_member',
    'm-customer': 'view_m_customer',
    'm-whatsapp': 'view_m_whatsapp',
    'm-permissions': 'view_m_permissions',
    'r-workshop': 'view_r_workshop',
    'r-followup': 'view_r_followup',
    'r-credentials': 'view_r_credentials',
    backup: 'view_backup',
    login: 'public'
  };

  const PERM_GROUPS = [
    { id: 'dashboard', icon: '🏠', label: 'डैशबोर्ड (Dashboard)' },
    { id: 'registration', icon: '📝', label: 'ऑनलाइन रजिस्ट्रेशन' },
    { id: 'software', icon: '💰', label: 'सॉफ्टवेयर एवं कीमत' },
    { id: 'workshops', icon: '📅', label: 'आगामी वर्कशॉप' },
    { id: 'add_user', icon: '➕', label: 'नए सदस्य जोड़ें' },
    { id: 'help', icon: '❓', label: 'सहायता / अनुरोध / सुझाव' },
    { id: 'attendance', icon: '📍', label: 'उपस्थिति (Attendance)' },
    { id: 'master', icon: '🛠️', label: 'मास्टर सेटअप' },
    { id: 'report', icon: '📋', label: 'रजिस्ट्रेशन, फॉलोअप व पार्टी लिस्ट' },
    { id: 'backup', icon: '⚙️', label: 'बैकअप व सेटिंग्स' }
  ];

  const PERMISSION_ROWS = [
    // 1. डैशबोर्ड
    { group: 'dashboard', key: 'view_dashboard', label: 'डैशबोर्ड (Dashboard मुख्य पेज)' },
    { group: 'dashboard', key: 'view_dash_banner', label: 'डैशबोर्ड बैनर (प्रमोशनल बैनर / लोगो ऑन-ऑफ)' },
    { group: 'dashboard', key: 'view_dash_carousel', label: 'डैशबोर्ड स्लाइड्स — सभी एक साथ ऑन/ऑफ (मास्टर स्विच)' },
    { group: 'dashboard', key: 'dash_slide_features', label: '  ↳ खास विशेषताएँ (Special Features)' },
    { group: 'dashboard', key: 'dash_slide_benefits', label: '  ↳ सॉफ्टवेयर के फायदे (Software Benefits)' },
    { group: 'dashboard', key: 'dash_slide_mrp', label: '  ↳ एमआरपी (Software MRP)' },
    { group: 'dashboard', key: 'dash_slide_launching', label: '  ↳ सॉफ्टवेयर लॉन्चिंग ऑफर (Software Launching Offer)' },
    { group: 'dashboard', key: 'dash_slide_ws_offer', label: '  ↳ वर्कशॉप डे स्पेशल ऑफर (Workshop Day Special Offer)' },
    // 2. ऑनलाइन रजिस्ट्रेशन
    { group: 'registration', key: 'view_registration', label: 'ऑनलाइन रजिस्ट्रेशन फॉर्म (Registration Form)' },
    { group: 'registration', key: 'public_direct_reg_only', isModeFlag: true, label: '🚀 डायरेक्ट केवल रजिस्ट्रेशन मोड (केवल पहला बैनर + रजिस्ट्रेशन फॉर्म दिखे, बाकी सब हाइड)' },
    // 3. सॉफ्टवेयर एवं कीमत
    { group: 'software', key: 'view_software', label: 'सॉफ्टवेयर जानकारी व कीमत (Software & Price)' },
    // 4. आगामी वर्कशॉप
    { group: 'workshops', key: 'view_workshops', label: 'वर्कशॉप व मास्टर क्लास सूची (Upcoming Workshop)' },
    // 5. नए सदस्य जोड़ें
    { group: 'add_user', key: 'view_add_user', label: 'नया सदस्य जोड़ें / एडमिन द्वारा बुकिंग' },
    // 6. सहायता / अनुरोध / सुझाव
    { group: 'help', key: 'view_help', label: 'सहायता / अनुरोध / सुझाव' },
    // 7. उपस्थिति (Attendance)
    { group: 'attendance', key: 'view_attendance', label: 'उपस्थिति (Attendance) पेज देखें' },
    { group: 'attendance', key: 'att_bypass_location', label: 'बिना लोकेशन ट्रेस किए मोबाइल नं. से उपस्थिति (Attendance by Mobile Only)' },
    { group: 'attendance', key: 'public_direct_att_only', isModeFlag: true, label: '🚀 डायरेक्ट केवल उपस्थिति (Attendance) मोड (केवल पहला बैनर + उपस्थिति मोबाइल नं. दिखे, बाकी सब हाइड)' },
    // 8. मास्टर सेटअप
    { group: 'master', key: 'view_m_category', label: 'मास्टर: वर्कशॉप कैटेगरी मास्टर' },
    { group: 'master', key: 'view_m_workshop', label: 'मास्टर: वर्कशॉप मास्टर / मास्टर क्लास' },
    { group: 'master', key: 'view_m_regmaster', label: 'मास्टर: ऑनलाइन रजिस्ट्रेशन मास्टर (सूक्ष्म नियंत्रण)' },
    { group: 'master', key: 'view_m_price', label: 'मास्टर: प्राइस व ऑफर मास्टर' },
    { group: 'master', key: 'manage_installments', label: 'इंस्टॉलमेंट सेटिंग व अनुमति (Allow / No. / Duration)' },
    { group: 'master', key: 'view_m_partner', label: 'मास्टर: मैनेजर मास्टर' },
    { group: 'master', key: 'view_m_staff', label: 'मास्टर: स्टाफ मास्टर' },
    { group: 'master', key: 'view_m_datasource', label: 'मास्टर: डेटा सोर्स मास्टर (Data Source Master)' },
    { group: 'master', key: 'view_m_member', label: 'मास्टर: पार्टी मास्टर (Party Master)' },
    { group: 'master', key: 'view_m_customer', label: 'मास्टर: कस्टमर मास्टर (रेगुलर / इन रेगुलर / अनजान)' },
    { group: 'master', key: 'view_m_whatsapp', label: 'मास्टर: WhatsApp टेक्स्ट व टेम्पलेट मास्टर' },
    { group: 'master', key: 'view_m_admin', label: 'मास्टर: यूज़र मास्टर (User Master)' },
    { group: 'master', key: 'view_m_permissions', label: 'मास्टर: यूज़र मैनेजमेंट (रोल परमिशन मैट्रिक्स)' },
    // 9. रजिस्ट्रेशन, फॉलोअप व पार्टी लिस्ट
    { group: 'report', key: 'view_r_workshop', label: 'कुल रजिस्ट्रेशन' },
    { group: 'report', key: 'view_r_followup', label: 'फॉलोअप व मेंबर एक्टिविटी (Member History)' },
    { group: 'report', key: 'view_r_credentials', label: 'पार्टी लिस्ट (यूज़र ID व पासवर्ड)' },
    // 10. बैकअप व सेटिंग्स
    { group: 'backup', key: 'view_backup', label: 'बैकअप व सिस्टम सेटिंग्स (Backup & Settings)' }
  ];

  const DASH_SLIDE_SUB_KEYS = [
    'dash_slide_features',
    'dash_slide_benefits',
    'dash_slide_mrp',
    'dash_slide_launching',
    'dash_slide_ws_offer'
  ];

  function getDefaultRolePermissions() {
    return {
      Public: {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        public_direct_reg_only: false,
        view_add_user: false,
        view_help: true,
        view_attendance: true,
        public_direct_att_only: false,
        att_bypass_location: false,
        view_tx_sale: false,
        view_tx_received: false,
        view_tx_expense: false,
        view_tx_staff: false,
        view_m_category: false,
        view_m_workshop: false,
        view_m_exphead: false,
        view_m_price: false,
        view_m_dealer: false,
        view_m_developer: false,
        view_m_partner: false,
        view_m_staff: false,
        view_m_datasource: false,
        view_m_admin: false,
        view_m_member: false,
        view_m_customer: false,
        view_m_whatsapp: false,
        view_m_permissions: false,
        view_r_workshop: false,
        view_r_followup: false,
        view_r_staff: false,
        view_r_financial: false,
        view_r_ledger: false,
        view_r_credentials: false,
        view_user: true,
        view_backup: false,
        eu_view_pass: false,
        eu_view_software: false,
        eu_change_pin: false,
        dlr_view_sales: false,
        dlr_view_ledger: false,
        dlr_change_pass: false,
        manage_installments: false,
        view_dash_banner: true,
        view_dash_carousel: true,
        dash_slide_features: true,
        dash_slide_benefits: true,
        dash_slide_mrp: true,
        dash_slide_launching: true,
        dash_slide_ws_offer: true
      },
      'End User': {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        public_direct_reg_only: false,
        view_add_user: false,
        view_help: true,
        view_attendance: true,
        public_direct_att_only: false,
        att_bypass_location: false,
        view_tx_sale: false,
        view_tx_received: false,
        view_tx_expense: false,
        view_tx_staff: false,
        view_m_category: false,
        view_m_workshop: false,
        view_m_exphead: false,
        view_m_price: false,
        view_m_dealer: false,
        view_m_developer: false,
        view_m_partner: false,
        view_m_staff: false,
        view_m_datasource: false,
        view_m_admin: false,
        view_m_member: false,
        view_m_customer: false,
        view_m_whatsapp: false,
        view_m_permissions: false,
        view_r_workshop: false,
        view_r_followup: false,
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
        dlr_change_pass: false,
        manage_installments: false,
        view_dash_banner: true,
        view_dash_carousel: true,
        dash_slide_features: true,
        dash_slide_benefits: true,
        dash_slide_mrp: true,
        dash_slide_launching: true,
        dash_slide_ws_offer: true
      },
      Promoter: {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        public_direct_reg_only: false,
        view_add_user: true,
        view_help: true,
        view_attendance: true,
        public_direct_att_only: false,
        att_bypass_location: false,
        view_tx_sale: true,
        view_tx_received: false,
        view_tx_expense: false,
        view_tx_staff: false,
        view_m_category: false,
        view_m_workshop: false,
        view_m_exphead: false,
        view_m_price: false,
        view_m_dealer: false,
        view_m_developer: false,
        view_m_partner: false,
        view_m_staff: false,
        view_m_datasource: false,
        view_m_admin: false,
        view_m_member: false,
        view_m_customer: false,
        view_m_whatsapp: false,
        view_m_permissions: false,
        view_r_workshop: true,
        view_r_followup: true,
        view_r_staff: false,
        view_r_financial: true,
        view_r_ledger: true,
        view_r_credentials: false,
        view_user: true,
        view_backup: false,
        eu_view_pass: false,
        eu_view_software: true,
        eu_change_pin: false,
        dlr_view_sales: true,
        dlr_view_ledger: true,
        dlr_change_pass: true,
        manage_installments: true,
        view_dash_banner: true,
        view_dash_carousel: true,
        dash_slide_features: true,
        dash_slide_benefits: true,
        dash_slide_mrp: true,
        dash_slide_launching: true,
        dash_slide_ws_offer: true
      },
      Staff: {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        public_direct_reg_only: false,
        view_add_user: true,
        view_help: true,
        view_attendance: true,
        public_direct_att_only: false,
        att_bypass_location: false,
        view_tx_sale: false,
        view_tx_received: false,
        view_tx_expense: false,
        view_tx_staff: false,
        view_m_category: false,
        view_m_workshop: false,
        view_m_exphead: false,
        view_m_price: false,
        view_m_dealer: false,
        view_m_developer: false,
        view_m_partner: false,
        view_m_staff: false,
        view_m_datasource: false,
        view_m_admin: false,
        view_m_member: false,
        view_m_customer: false,
        view_m_whatsapp: false,
        view_m_permissions: false,
        view_r_workshop: true,
        view_r_followup: true,
        view_r_staff: false,
        view_r_financial: false,
        view_r_ledger: false,
        view_r_credentials: false,
        view_user: true,
        view_backup: false,
        eu_view_pass: false,
        eu_view_software: false,
        eu_change_pin: false,
        dlr_view_sales: false,
        dlr_view_ledger: false,
        dlr_change_pass: false,
        manage_installments: false,
        view_dash_banner: true,
        view_dash_carousel: true,
        dash_slide_features: true,
        dash_slide_benefits: true,
        dash_slide_mrp: true,
        dash_slide_launching: true,
        dash_slide_ws_offer: true
      },
      'Workshop Admin': {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        public_direct_reg_only: false,
        view_add_user: true,
        view_help: true,
        view_attendance: true,
        public_direct_att_only: false,
        att_bypass_location: false,
        view_tx_sale: false,
        view_tx_received: false,
        view_tx_expense: false,
        view_tx_staff: false,
        view_m_category: false,
        view_m_workshop: true,
        view_m_exphead: false,
        view_m_price: false,
        view_m_dealer: false,
        view_m_developer: false,
        view_m_partner: false,
        view_m_staff: false,
        view_m_datasource: false,
        view_m_admin: false,
        view_m_member: false,
        view_m_customer: false,
        view_m_whatsapp: false,
        view_m_permissions: false,
        view_r_workshop: true,
        view_r_followup: true,
        view_r_staff: false,
        view_r_financial: false,
        view_r_ledger: false,
        view_r_credentials: false,
        view_user: true,
        view_backup: false,
        eu_view_pass: false,
        eu_view_software: false,
        eu_change_pin: false,
        dlr_view_sales: false,
        dlr_view_ledger: false,
        dlr_change_pass: false,
        manage_installments: false,
        view_dash_banner: true,
        view_dash_carousel: true,
        dash_slide_features: true,
        dash_slide_benefits: true,
        dash_slide_mrp: true,
        dash_slide_launching: true,
        dash_slide_ws_offer: true
      },
      Admin: {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        public_direct_reg_only: false,
        view_add_user: true,
        view_help: true,
        view_attendance: true,
        public_direct_att_only: false,
        att_bypass_location: true,
        view_tx_sale: true,
        view_tx_received: true,
        view_tx_expense: true,
        view_tx_staff: true,
        view_m_category: true,
        view_m_workshop: true,
        view_m_regmaster: true,
        view_m_exphead: true,
        view_m_price: true,
        view_m_dealer: true,
        view_m_developer: true,
        view_m_partner: true,
        view_m_staff: true,
        view_m_datasource: true,
        view_m_admin: true,
        view_m_member: true,
        view_m_customer: true,
        view_m_whatsapp: true,
        view_m_permissions: true,
        view_r_workshop: true,
        view_r_followup: true,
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
        dlr_change_pass: true,
        manage_installments: true,
        view_dash_banner: true,
        view_dash_carousel: true,
        dash_slide_features: true,
        dash_slide_benefits: true,
        dash_slide_mrp: true,
        dash_slide_launching: true,
        dash_slide_ws_offer: true
      },
      'Super Admin': {
        view_dashboard: true,
        view_software: true,
        view_workshops: true,
        view_registration: true,
        public_direct_reg_only: false,
        view_add_user: true,
        view_help: true,
        view_attendance: true,
        public_direct_att_only: false,
        att_bypass_location: true,
        view_tx_sale: true,
        view_tx_received: true,
        view_tx_expense: true,
        view_tx_staff: true,
        view_m_category: true,
        view_m_workshop: true,
        view_m_regmaster: true,
        view_m_exphead: true,
        view_m_price: true,
        view_m_dealer: true,
        view_m_developer: true,
        view_m_partner: true,
        view_m_staff: true,
        view_m_datasource: true,
        view_m_admin: true,
        view_m_member: true,
        view_m_customer: true,
        view_m_whatsapp: true,
        view_m_permissions: true,
        view_r_workshop: true,
        view_r_followup: true,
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
        dlr_change_pass: true,
        manage_installments: true,
        view_dash_banner: true,
        view_dash_carousel: true,
        dash_slide_features: true,
        dash_slide_benefits: true,
        dash_slide_mrp: true,
        dash_slide_launching: true,
        dash_slide_ws_offer: true
      }
    };
  }

  function getDefaultRegistrationMaster() {
    return {
      formEnabled: true,
      pausedMessage: '⏳ अभी ऑनलाइन रजिस्ट्रेशन अस्थायी रूप से बंद है। कृपया सहायता के लिए संपर्क करें।',
      showWorkshopsListBtn: true,
      allowPassFeature: true,
      showQuickPassBtn: true,
      autoOpenPassOnSubmit: true,
      showRefreshBtn: true,
      enableRepeatLookup: true,
      fields: {
        mobile: { show: true, req: true },
        name: { show: true, req: true },
        studio: { show: true, req: false },
        address: { show: true, req: true },
        clientCity: { show: true, req: true },
        clientState: { show: true, req: true },
        email: { show: true, req: false },
        businessType: { show: true, req: false }
      },
      defaultState: 'CHHATTISGARH',
      showEmailHint: true,
      bizOptions: {
        Studio: true,
        Freelancer: true,
        'Album Designer': true,
        'Video Editor': true,
        'CSC / Online Job': true,
        Other: true
      },
      showCredentialsBox: true,
      showUserIdField: true,
      showPinField: true,
      showWorkshopBox: true,
      showRegSysDate: true,
      showWsCity: true,
      showWsCategory: true,
      showWsDate: true,
      showWsTime: true,
      showWsSummary: true,
      defaultWorkshopId: ''
    };
  }

  function normalizeRegistrationMasterConfig(raw) {
    const def = getDefaultRegistrationMaster();
    const src = raw && typeof raw === 'object' ? raw : {};
    const out = Object.assign({}, def, src);
    const normBool = (val, fallback) => (val === undefined ? fallback : !!val);

    [
      'formEnabled', 'showWorkshopsListBtn', 'allowPassFeature', 'showQuickPassBtn',
      'autoOpenPassOnSubmit', 'showRefreshBtn', 'enableRepeatLookup', 'showEmailHint',
      'showCredentialsBox', 'showUserIdField', 'showPinField', 'showWorkshopBox',
      'showRegSysDate', 'showWsCity', 'showWsCategory', 'showWsDate', 'showWsTime', 'showWsSummary'
    ].forEach(k => {
      out[k] = normBool(src[k], def[k]);
    });

    out.pausedMessage = typeof src.pausedMessage === 'string' && src.pausedMessage.trim()
      ? src.pausedMessage.trim()
      : def.pausedMessage;
    out.defaultState = typeof src.defaultState === 'string' && src.defaultState.trim()
      ? src.defaultState.trim().toUpperCase()
      : def.defaultState;
    out.defaultWorkshopId = typeof src.defaultWorkshopId === 'string' ? src.defaultWorkshopId.trim() : '';

    out.fields = {};
    const rawFields = src.fields && typeof src.fields === 'object' ? src.fields : {};
    Object.keys(def.fields).forEach(fk => {
      const df = def.fields[fk];
      const rf = rawFields[fk] && typeof rawFields[fk] === 'object' ? rawFields[fk] : {};
      out.fields[fk] = {
        show: normBool(rf.show, df.show),
        req: normBool(rf.req, df.req)
      };
    });

    out.bizOptions = {};
    const rawBiz = src.bizOptions && typeof src.bizOptions === 'object' ? src.bizOptions : {};
    Object.keys(def.bizOptions).forEach(bk => {
      out.bizOptions[bk] = normBool(rawBiz[bk], def.bizOptions[bk]);
    });
    return out;
  }

  function getRegMasterCfg() {
    db.registrationMaster = normalizeRegistrationMasterConfig(db && db.registrationMaster);
    return db.registrationMaster;
  }

  const BILASPUR_WS101_ROWS = [
    ['2026-11-15T21:23:18', 'Saurabh Dewangan', '9752642979', 'BILASPUR', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T21:30:32', 'Pradeep mitra', '9329339778', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T21:35:30', 'Amar Gupta', '9399241877', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T21:35:58', 'Yogesh', '8839588878', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T21:37:57', 'Vicky Bhaskar', '9098020064', 'Takhatpur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-15T21:42:11', 'Ravi Shankar', '9111606000', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T21:57:57', 'HORILAL Rajak', '9827171698', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T22:12:44', 'Manish sahu', '9109204850', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T22:18:24', 'Ajay yadav', '9340344963', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-15T22:22:23', 'Ravikant', '9009228428', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T22:22:56', 'Krishna sahu Golu', '7999392264', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-15T22:53:04', 'RAKESH SHARMA', '9827910253', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T01:27:48', 'Rishikesh verma', '9713975794', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T06:29:38', 'Ram patel', '7999748575', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T07:00:19', 'Hemant thakur', '9893207571', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T07:19:00', 'Rupesh Sahu', '6262420062', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T07:33:16', 'Hemant Singh Chouhan', '9754014399', 'BILASPUR', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T09:03:48', 'Tushar Kanti Ghosh', '9827904565', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T10:14:05', 'Raju kashyap', '9755769502', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T10:21:35', 'Ansh Chouhan', '8319672013', 'BILASPUR', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T11:17:04', 'Mukesh Kumar Singh', '9827496818', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T11:39:26', 'Roshan singh rajput', '7999522353', 'Bilaspur', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T11:40:17', 'Karan rao', '9302517139', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T12:16:46', 'Prem Kumar sahu', '9340321461', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T12:18:03', 'Adarsh studio', '9993805301', 'RATANPUR', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T12:39:40', 'Ravi Kumar Yadav', '7987399289', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T12:48:53', 'Balwant singh thakur', '9644458589', 'SENDARI', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T12:49:10', 'LOKESH RATNAKAR', '7224983085', 'Sakari Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T12:52:19', 'Pupesh kumar sahu', '9109932931', 'Chicholi', 'Studio, CSC / Online Job', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T12:54:55', 'SURENDRA KUMAR KAUSHIK', '9926533120', 'CHHATAUNA', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T13:04:46', 'Ajay kumar sahu', '7389309940', 'Lakhram, ratanpur,bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T13:07:18', 'Yogesh', '9617534862', 'Mungeli', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T13:10:36', 'Raja badole', '9039129157', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T13:12:24', 'PRITHVI KANT', '9174893206', 'BIRRA', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T13:12:28', 'Harishankar kanwar', '9098005479', 'Akaltara', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T13:37:51', 'Vikash sahu', '9399173302', 'Sakri , Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T13:38:18', 'Parekh kumar', '7879476859', 'Kasdol', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T13:49:47', 'Mohammad sailani', '9425229074', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T14:50:06', 'Rajesh Sahu', '9691408448', 'Korba', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T14:58:40', 'Panchi photo studio', '9630124421', 'Mopka Bilaspur (C.G.)', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:18:58', 'Abhinav gupta', '9926561548', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:19:47', 'Zaheer jafri', '7999272699', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:25:00', 'Amar Yadav', '8817772752', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:37:38', 'Ravi kumar patel', '6267764811', 'Baloda', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:27:55', 'Pradeep kumar', '7697332968', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T15:29:35', 'shyam', '8085050352', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:32:42', 'Manish patel', '9098958099', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:41:39', 'Rakesh Kumar Sahu', '8516015889', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T15:58:27', 'GK Sahu', '8103044491', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T16:02:55', 'Pratap kewat', '8103573802', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T16:05:24', 'Ajay', '7489937449', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T16:09:17', 'Navin Chandrakar', '8878528170', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (3x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T16:14:21', 'Kaleshwar ratre', '8319392959', 'Akaltara', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T16:21:43', 'Manish Patel', '8085391666', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T16:23:08', 'DEEPAK CHAKRADHARI', '9827282412', 'bhatapara', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T16:32:39', 'HARISH CHANDRAKAR', '9111731487', 'BILASPUR', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T16:39:00', 'Prem Singh', '8345955961', 'Kharagpur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T16:53:49', 'Ankit pathak', '7987391077', 'Bilaspur Chhattisgarh', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T17:00:02', 'Sagar', '7828630314', 'Gaurella', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T17:04:52', 'नवीन कुमार दुबे', '9977939412', 'बिलासपुर', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T17:05:39', 'laxmi narayan rathore', '9301535471', 'Korba', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T17:19:15', 'dhanpatkumarsuryavanshi', '9399268340', 'Bilaspur sarkanda', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T17:19:59', 'Ritesh khande', '9343697985', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T17:33:13', 'Laxmi Narayan mourya', '7566028620', 'Bilaspur Chhattisgarh', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:08:35', 'Shashank gupta', '7770862596', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T18:09:14', 'Ajay Biswas', '9301885510', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:12:19', 'veeru rajak', '8982852996', 'BILASPUR', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:13:15', 'Lokesh Banjare', '7566133393', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:16:55', 'vikramkewat', '9755296351', 'Bsp', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:30:07', 'Shine multimedia', '9827123809', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:30:57', 'Pavel Prajapati', '8878164094', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:32:08', 'Durgesh patel studio Dindori lormi', '8349386342', 'Dindori lormi cg', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:33:11', 'Rakesh hajari', '9770711412', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T18:34:37', 'Sachin Hajari', '9907998976', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T18:37:51', 'Hemant thakur', '', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:00:02', 'Parkash sahu', '9691067284', 'Bilaspur', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:01:11', 'Gulshan Singh Rajput', '7869894225', 'Nawagaon Venkat', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:03:46', 'Kailash jaiswal', '9754411958', 'Takhatpur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:09:51', 'Arun Pal', '9827169635', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:33:41', 'Gupteshwar', '8839476168', 'Jhalrounda,sakti', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:50:29', 'Kishan yadav', '9111474739', 'Bhothiya', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:52:18', 'Akshay diwan', '8319138685', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T19:59:03', 'Rajkumar patel', '9171766617', 'Mangla bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T20:13:10', 'Firoj kumar', '7987937124', 'Bilaspur', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T20:20:51', 'Gajendra sahu', '7828147143', 'Raigarh', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T20:33:44', 'Dinesh kumar chandra', '6263471418', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T20:50:27', 'Ravi Kumar', '6264155587', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (3x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T20:57:32', 'Srinivasa Rao', '9229466622', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T21:07:46', 'Omkar jaiswal', '9827134719', 'Takhatpur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T21:05:36', 'Aman patel', '7805980198', 'Bilashpur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (3x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T21:28:33', 'Pramila porte', '7697054728', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-16T21:34:12', 'Yuvraj Chandra', '8103434928', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T21:37:24', 'Yogesh Sahi', '7694932304', 'Sargaon', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T21:41:12', 'Sanskar upadhyay', '6265900179', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T22:03:20', 'Click by ankit', '7489732733', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T22:05:09', 'Rajesh Gupta', '9131884886', 'Bilaspur Chhattisgarh', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T22:29:41', 'Sujal shrivas', '6268537620', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T23:07:13', 'Sunil yadav', '9340435109', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-16T23:18:18', 'ajesh Kumar', '9238073902', 'CHAMPA', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-17T00:28:39', 'Ramesh dewangan ( Rishi Digital)', '7489344176', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T00:57:36', 'Ravi patel', '7999251348', 'Turkadih', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T06:09:55', 'Bablu Digital studio', '7773068026', 'Bahatara', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T08:19:10', 'Abhijeet Dubey', '6232340052', 'Akt', 'Video Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T08:19:38', 'Surendra Kumar', '9179650057', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T08:35:13', 'Sanju yadav', '9770806058', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T08:47:36', 'Devendra Jaiswal', '6263079984', 'Thakatpur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T09:04:32', 'Dharam Kumar (The Kids Studio)', '7772002793', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T09:11:55', 'Pushpendra prajapati', '7879776527', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T09:15:19', 'Dharmendra kaushik', '8770271458', 'Bilaspur-Chhattisgarh', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T09:26:36', 'Vijay kumar', '7869504624', 'Balodabazar', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T10:15:44', 'KD Mahant', '9669117309', 'Akaltara', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T10:22:01', 'Rama (Ramkalesh)', '9993686040', 'Belmundi', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T10:29:24', 'Monu kanwar', '9302071639', 'Champa Chhattisgarh', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T10:46:17', 'Tukeshwar singh kanwar', '8815300772', 'Sakreli (baradwar)', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T10:59:41', 'Sagar Patel', '8839325804', 'Baradwar', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-17T11:11:17', 'Dhanraj yadav', '7999636964', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T11:46:29', 'Alfaiz raza', '9109590081', 'Bsp', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T14:26:03', 'Ravi Anand Tirkey', '7089557886', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T19:06:32', 'SURAJ MANDAL', '8817950299', 'BILASPUR', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T19:07:49', 'Raju singh', '9301351416', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T19:21:18', 'suraj kumar rajak', '7828785806', 'ved parsada masturi bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T20:03:41', 'SATISH DAS MANIKPURI', '9302552293', 'Akaltara', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T22:17:51', 'Rakesh walde', '9993273749', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-17T22:29:45', 'Birendra Jaiswal', '9340447517', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (3x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T11:28:39', 'Ashok Patel', '7222940419', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T11:35:02', 'Vicky Agrawal', '9302851667', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T11:59:35', 'Kamlesh sahu', '9827820260', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T12:42:38', 'Bhupendra', '9203196255', 'Bilaspur', 'Video Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T12:45:07', 'Shruti Dhruw', '6267314659', 'Bilaspur/Salfa', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T12:48:18', 'Radhika dhruw', '8982805511', 'Bilaspur', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T12:48:40', 'Syamu sonwani', '9302877418', 'Bilaspur', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T12:51:38', 'Khushboo ayam', '7828494041', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T12:51:49', 'Dhanush yadav', '7489503860', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (3x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T12:51:49', 'Mamta dhiwar', '6267919078', 'Bilaspur', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T12:53:29', 'Shubham Agrawal', '7000183022', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T13:00:00', 'Pooja Nishad', '9111587703', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T13:06:23', 'Dikesh sahu', '8085160664', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T13:11:16', 'Kishore Yadav', '6260431100', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T13:46:20', 'Devraj yadav', '6260776873', 'अकलतरा', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T13:58:48', 'ASHOK KUMAR VISHWKARMA', '8964866122', 'Kasniya(katghora)', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T15:05:39', 'Ganesh dhiwar', '9301612519', 'Seepat', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T15:09:39', 'Dhananjay Kumar Dhiwar', '8878426096', 'Tekar', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (4x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T15:51:37', 'Chandni', '6262812892', 'BILaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T16:00:13', 'Ravindra kumar Rajak', '9826687420', 'Bilaspur', 'Album Designer, Photo Editor', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T16:23:50', 'Sanjeet jangde', '7389749847', 'Kotmi sonar', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T16:27:53', 'Shubham gupta', '7000641154', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T16:44:59', 'balraj patel', '9826127230', 'champa', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T17:19:36', 'Nikhil', '8349781994', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T18:11:57', 'Rajesh Kumar Sahu', '9131865331', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T18:14:53', 'Yash batra', '7471199915', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T18:16:41', 'D.suresh kumar', '8770238283', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T18:41:24', 'Rajesh kumar', '9644731748', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T18:57:41', 'deepak patel', '8120954494', 'bhatchoura', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T19:20:53', 'Sanju photography', '8839804303', 'Janjgir Champa Akaltara', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T19:32:38', 'Laxminarayan taigore', '9300422525', 'Akaltara', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T20:16:51', 'Amar kashyap', '9907724396', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-18T20:46:56', 'Raja Dhiwar', '9399194345', 'Tekar', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-18T22:42:22', 'Barun Kumar taigore', '9770374530', 'Akaltara', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-19T06:21:58', 'Yogendra vaishnav', '7692053672', 'Akaltara', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T07:14:18', 'Bombay photo studio', '9981369825', 'Pali', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T08:31:46', 'Suyash Mishra', '9303677326', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T09:00:18', 'Vikas kaushik', '7389082806', 'BILASPUR', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T09:10:55', 'devesh kaushik', '9617399051', 'sakri bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T10:08:37', 'Abhay yadav', '7869337990', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T11:33:17', 'Prashant Kumar Bareth', '6264654934', 'Sakti', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T11:48:55', 'Anish gupta', '9039369369', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T12:36:02', 'Kamal sahu', '9754090501', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T12:36:09', 'durgesh sahu', '7722957919', 'Bilaspur', 'Freelancer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T12:56:50', 'Roshan Dewangan', '9340776199', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T14:24:14', 'Archana Tembhurnikar', '9584623445', 'Bilaspur', 'Album Designer', 'BILASPUR STUDIO.xlsx से अपलोड'],
    ['2026-11-19T16:06:28', 'Umashankar sahu', '9926855565', 'Bilaspur', 'Studio', 'BILASPUR STUDIO.xlsx से अपलोड']
  ];

  function createBilaspurWs101Workshop() {
    return {
      id: 'WS-101',
      categoryId: 'CAT-OFFLINE',
      mode: 'Offline',
      organizerType: 'Developer',
      organizerDeveloperId: 'DEV-102',
      organizerName: 'ANSH COLOR LAB, BILASPUR',
      contactNo: '9111999801',
      title: 'बिलासपुर AI पावर एल्बम लाइव वर्कशॉप (होटल प्रीत)',
      city: 'BILASPUR (C.G.)',
      duration: '4 घंटे',
      venue: 'होटल प्रीत (Hotel Preet), बिलासपुर',
      date: '2026-11-19',
      time: '11:00 AM - 03:00 PM',
      lat: 22.0797,
      lng: 82.1409,
      radiusMeters: 300,
      capacity: 220,
      status: 'Expired'
    };
  }

  function buildBilaspurWs101Registrations() {
    if (!Array.isArray(BILASPUR_WS101_ROWS)) return [];
    return BILASPUR_WS101_ROWS.map((row, idx) => {
      const [createdAt, name, mobile, clientCity, bizType, note] = row;
      const id = 'WS101-' + String(idx + 1).padStart(3, '0');
      const pin = String(1000 + ((idx * 137 + 421) % 8999));
      return {
        id,
        name: name || '',
        mobile: mobile || '',
        clientCity: clientCity || 'Bilaspur',
        address: clientCity || 'Bilaspur',
        email: '',
        studio: '',
        businessType: bizType || 'Studio',
        workshopId: 'WS-101',
        mode: 'Offline',
        city: 'BILASPUR (C.G.)',
        date: '2026-11-19',
        time: '11:00 AM - 03:00 PM',
        userId: mobile || id,
        pin,
        status: 'Registered',
        attendanceMethod: '',
        checkinAt: '',
        purchased: false,
        finalAmount: 0,
        paidAmount: 0,
        balanceAmount: 0,
        payMode: '',
        dealerId: '',
        commissionAmount: 0,
        licenseKey: '',
        rescheduledFrom: '',
        note: note || 'BILASPUR STUDIO.xlsx से अपलोड',
        regDate: String(createdAt || '2026-11-19').slice(0, 10),
        createdAt: createdAt || '2026-11-19T10:00:00'
      };
    });
  }

  const CHAMPA_WS102_ROWS = [
    ['2026-11-23T16:05:59', 'Praveen Kasera', '7067267453', 'Sakti', 'Sakti', 'Freelancer, Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T16:45:00', 'Swarup purkait', '7000368756', 'bada bazar', 'Chirimiri', 'Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T17:12:59', 'DEVENDRA SURYAWANSHI', '9685088232', 'BARADWAR', 'BARADWAR', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T17:21:00', 'Pawan chandra (Avinash studio) [1]', '9753811996', 'Kirari malkharauda dist sakti', 'Kirari malkharauda dist sakti', 'Studio', 'WS-102 Champa Excel से अपलोड (5x फॉर्म एंट्री मर्ज; अन्य नाम: Pawan chandra, Ajay Kumar Chandra, Pawan chandra (Avinash studio ))'],
    ['2026-11-23T17:26:59', 'Lokesh patel', '9098267500', 'Hasoud', 'Hasoud', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T17:51:59', 'Ritesh Kumar Jaiswal', '9617633832', 'Dabhara', 'Dabhara', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T17:57:59', 'Rauf khan', '9329292917', 'Baloda', 'Janjgir champa', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T18:00:59', 'Riteshwar dewangan', '6260606087', 'Birra', 'Birra', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T18:06:00', 'Mahendra chandra', '9131671253', 'Lakhurri', 'Janjgir champa', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T18:31:59', 'Vinod dewangan', '9981550220', 'Janjgir', 'Janjgir', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-23T21:54:00', 'Vikas kaushik', '7389082806', 'BILASPUR', 'BILASPUR', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Krishna Dewangan', '9131940721', 'Champa', 'Champa', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-24T12:53:00', 'Dev kumar kashyap', '8817414474', 'Mehanda', 'Janjgir champa', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-24T13:23:59', 'Harishankar kanwar', '9098005479', 'Akaltara', 'Akaltara', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-24T17:35:59', 'Satish Das Manikputi', '9302552293', 'Akaltara', 'Akaltara', 'Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-24T19:36:59', 'Hori Sahu', '9691631675', 'Sakti Malkharoda', 'Sakti Malkharoda', 'Freelancer', 'WS-102 Champa Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-24T20:57:59', 'Ritesh', '7828729243', 'Sakti', 'Sakti', 'Freelancer, Photo Editor', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-24T21:36:00', 'Shivam Jaiswal', '9131883113', 'Portha , Sakti', 'Portha , Sakti', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'MANISHANKAR DANSENA', '9575722884', 'Bodasagar', 'Bodasagar', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-25T12:56:00', 'Upendra dewangan', '7828276608', 'Sakti', 'Sakti', 'Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-25T13:05:00', 'Raju singh', '9893982850', 'Akaltara', 'Akaltara', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-25T13:05:00', 'Durgesh Dewangan', '6265172819', 'Kharod', 'Kharod', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-25T13:14:00', 'Manoj kumar sahu', '9300903663', 'Akaltara', 'Akaltara', 'Freelancer, Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-25T13:41:00', 'Shree studio shrinarayan', '9617931931', 'Shrinarayan', 'Shrinarayan', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-25T14:12:00', 'Yogiraj sahu', '6267779235', 'Gariaband', 'Gariaband', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-25T16:54:59', 'Kulesh kumar sahu', '9098546079', 'Bhilai', 'Bhilai', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T12:31:59', 'Gupteshwar', '8839476168', 'Village post - jhalrounda distr- sa', 'Sakti', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T12:31:59', 'Sunil kashyap', '8827744878', 'Rahoud', 'Rahoud', 'Freelancer, Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T12:53:00', 'Rahul Rathore', '7000131259', 'Janjgir', 'Janjgir', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T13:39:59', 'Tekram shriwas', '7898590534', 'Village post - Bhothiya ( Sakti C.G', 'Bhothiya', 'Freelancer', 'WS-102 Champa Excel से अपलोड (4x फॉर्म एंट्री मर्ज; अन्य नाम: Tekram Shrivas, Tek ram, Tetram)'],
    ['2026-11-26T14:15:00', 'BHUNESHWAR YADAW', '8319672779', 'AMANDULA', 'AMANDULA', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T15:02:00', 'Pradip Chandra', '9131584893', 'Amlidih', 'Amlidih', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T18:33:00', 'Mithlesh Bhargav', '9399160790', 'Hasoud', 'Hasoud', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T18:36:00', 'sateesh sahu', '7987498992', 'bilaspur', 'bilaspur', 'Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T20:19:59', 'DEEPAK MANIKPURI', '7879142236', 'Kera', 'Kera', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T20:24:59', 'Suraj Pratap Singh', '7223026046', 'Janjgir', 'Janjgir', 'Freelancer, Photo Editor', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T20:30:00', 'Harihar pratap', '9399372960', 'SARKHON', 'SARKHON', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T20:33:59', 'Tilak dewangan', '7805988321', 'Shivrinarayn kera', 'Shivrinarayn kera', 'Freelancer, Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T20:46:00', 'RAM Chauhan', '9179215193', 'Jhalraounda', 'Jhalraounda', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T20:51:59', 'Aatish kumar koshle', '7987572566', 'Sendri jaijaipur', 'Sendri jaijaipur', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-26T23:10:00', 'Navin Chandrakar', '8878528170', 'Bilaspur', 'Bilaspur', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Bhuvneshwar Prasad Patel', '9691176811', 'Siladehi janjgir champa', 'janjgir champa', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Pushpendra Dewangan', '9770309042', 'Champa', 'Champa', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Om patel', '9399508861', 'Bilaspur', 'Bilaspur', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Hemant thakur', '9893207571', 'Bilaspur', 'Bilaspur', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'वंश @"ीवास', '9770401860', 'Malkharoda', 'Malkharoda', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T10:00:00', 'Vimal chandra', '9755785331', 'Bartunga', 'Bartunga', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T10:00:59', 'Nikhil shriwas', '9340674766', 'Malkharoda', 'Malkharoda', 'Album Designer, Photo Editor', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T12:27:00', 'Sampat Sahu', '7974990728', 'Dahida', 'Dahida', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T12:38:59', 'Aryan bhaina', '7974928503', 'Dataud', 'Dataud', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T13:21:00', 'RAJKUMAR VERMA', '9302079601', 'TUNDRI', 'TUNDRI', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T14:39:00', 'Laxminarayan taigore kanchan studio', '9300422525', 'Akaltara', 'Akaltara', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T14:46:59', 'Ankit sahu', '9755100566', 'Pamgarh', 'Pamgarh', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:11:59', 'Prakash kashyap', '9993435657', 'Salkhan', 'Salkhan', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:13:00', 'Sanjay kashyap', '8959545318', 'Salkhan', 'Salkhan', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:17:00', 'Dipanshu kashyap', '9770142830', 'Salkhan', 'Salkhan', 'Freelancer', 'WS-102 Champa Excel से अपलोड (2x फॉर्म एंट्री मर्ज; अन्य नाम: chhotelal photo studio barra)'],
    ['2026-11-27T15:31:00', 'sandeep kumar patel', '7354026680', 'pamgarh', 'pamgarh', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:31:00', 'Maheshwar Sahu', '8871308400', 'Barra', 'Barra', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:33:59', 'Vikash surya', '6266722747', 'Janjgir', 'Janjgir', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:36:00', 'Nilesh dahare', '8815899268', 'Janjgir', 'Janjgir', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:47:00', 'Balraj patel', '9826127230', 'Champa', 'Champa', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T15:56:59', 'RADHE SINGH', '9685346568', 'AMODA HARDI', 'AMODA HARDI', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T16:18:00', 'Tushar yadav', '8959353588', 'Janjgir', 'Janjgir', 'Freelancer, Video Editor', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T16:18:00', 'Hemant Kumar ( THE PHOTODRAWE', '6267249442', 'Nawapara Kothari', 'Nawapara Kothari', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T16:23:59', 'Gautam Rajak', '6268258561', 'Janjgir', 'Janjgir', 'Freelancer', 'WS-102 Champa Excel से अपलोड (2x फॉर्म एंट्री मर्ज; अन्य नाम: Indrasen)'],
    ['2026-11-27T16:29:00', 'ALOK PRADHAN', '9424186686', 'SARIYA', 'SARIYA', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T17:30:00', 'Jivan singh', '9755784188', 'Champa', 'Champa', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T17:33:59', 'Govardhan chandra', '7000619875', 'Jaijaipur', 'Jaijaipur', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T17:46:59', 'CHANDRAHAS NIRALA', '9827603448', 'PAMGARH', 'PAMGARH', 'Freelancer, Video Editor', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T18:15:59', 'Yogendra patel', '9691200456', 'Tusma', 'Tusma', 'Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T19:50:00', 'Krishna Yadaw', '6261121666', 'Amandula', 'Malkharod', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T20:01:00', 'Mukesh Kumar nirmalkar', '9343004575', 'Jhalmala Akaltara', 'Jhalmala Akaltara', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T21:11:00', 'Barun Kumar taigore kanchan studio', '9770374530', 'Akaltara', 'Akaltara', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T21:13:59', 'vinaydas', '8085928291', 'Janjgir', 'Janjgir', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-27T22:05:59', 'Chandresh Kumar Kashyap', '7509434366', 'Janjgir', 'Janjgir', 'Photo Editor', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Bhanu Pratap', '6261707037', 'Champa', 'Champa', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Mitesh Dewangan', '9285549719', 'Pamgarh', 'Pamgarh', 'Album Designer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Manaharan Dewangan', '9098173030', 'Pamgarh', 'Pamgarh', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Daimand chandra', '9981781839', 'Jaijaipur', 'Jaijaipur', 'Freelancer', 'WS-102 Champa Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-11-28T10:00:00', 'Kamlesh jaiswal', '8817639061', 'Kanwalajhar', 'Kanwalajhar', 'Freelancer, Photo Editor', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Puran Sahu', '9009313010', 'Malkharoda', 'Malkharoda', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Lav Kumar Sahu', '6267865457', 'Godhana', 'Godhana', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'Bhagirathi kashyap', '9009652502', 'Semra', 'Semra', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:00:00', 'JAY DEWANGAN', '9691692148', 'Akaltara', 'Akaltara', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:34:59', 'Prakash kahsyap', '7987634580', 'Naila Janjgir', 'Naila Janjgir', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:57:59', 'Raju Bareth', '9977212484', 'Baradwar', 'Baradwar', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T10:59:59', 'Devesh Dewangan', '6262100874', 'Saktii', 'Saktii', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T11:48:00', 'Mahendra Surya', '6266555395', 'Janzgir Champa', 'Janzgir Champa', 'Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T12:17:00', 'Pradeep barman', '7024917093', 'Janjgir', 'Janjgir', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T12:18:00', 'Sankesh bhardwaj', '8602758312', 'Champa', 'Champa', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T12:18:00', 'Yash Yadav', '9302537446', 'Sarkhon', 'Sarkhon', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T12:22:00', 'Akash Suryavanshi', '9171788058', 'Janjgir', 'Janjgir', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T12:27:00', 'Kanha jaltare', '7489215783', 'Janjgir', 'Janjgir', 'Beginner', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T12:29:59', 'Kishan yadav', '9111474739', 'Bhothiya', 'Bhothiya', 'Studio', 'WS-102 Champa Excel से अपलोड'],
    ['2026-11-28T15:47:59', 'Chandrakant soni', '9827988731', 'Champa', 'Champa', 'Studio, Freelancer', 'WS-102 Champa Excel से अपलोड']
  ];

  function createChampaWs102Workshop() {
    return {
      id: 'WS-102',
      categoryId: 'CAT-OFFLINE',
      mode: 'Offline',
      organizerType: 'Developer',
      organizerDeveloperId: 'DEV-102',
      organizerName: 'ANSH COLOR LAB',
      contactNo: '9111999801',
      title: 'जांजगीर-चांपा AI पावर एल्बम लाइव वर्कशॉप',
      city: 'JANJGIR-CHAMPA (C.G.)',
      duration: '4 घंटे',
      venue: 'जांजगीर-चांपा वर्कशॉप हॉल (Champa)',
      date: '2026-11-28',
      time: '11:00 AM - 03:00 PM',
      lat: 22.0252,
      lng: 82.6512,
      radiusMeters: 300,
      capacity: 150,
      status: 'Expired'
    };
  }

  function buildChampaWs102Registrations() {
    if (!Array.isArray(CHAMPA_WS102_ROWS)) return [];
    return CHAMPA_WS102_ROWS.map((row, idx) => {
      const [createdAt, name, mobile, addr, clientCity, bizType, note] = row;
      const id = 'WS102-' + String(idx + 1).padStart(3, '0');
      const pin = String(1000 + ((idx * 173 + 519) % 8999));
      return {
        id,
        name: name || '',
        mobile: mobile || '',
        clientCity: clientCity || 'Janjgir-Champa',
        address: addr || clientCity || 'Janjgir-Champa',
        email: '',
        studio: '',
        businessType: bizType || 'Studio',
        workshopId: 'WS-102',
        mode: 'Offline',
        city: 'JANJGIR-CHAMPA (C.G.)',
        date: '2026-11-28',
        time: '11:00 AM - 03:00 PM',
        userId: mobile || id,
        pin,
        status: 'Registered',
        attendanceMethod: '',
        checkinAt: '',
        purchased: false,
        finalAmount: 0,
        paidAmount: 0,
        balanceAmount: 0,
        payMode: '',
        dealerId: '',
        commissionAmount: 0,
        licenseKey: '',
        rescheduledFrom: '',
        note: note || 'WS-102 Champa Excel से अपलोड',
        regDate: String(createdAt || '2026-11-28').slice(0, 10),
        createdAt: createdAt || '2026-11-28T10:00:00'
      };
    });
  }

  const MUNGELI_WS103_ROWS = [
    ['2026-12-09T12:46:57', 'Dhanpat', '9399268340', 'Bilaspur', 'Bilaspur', 'Album Designer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-09T17:01:12', 'Jayanta bagal', '7869262405', 'Takhatpur', 'Takhatpur', 'Studio', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-09T17:26:02', 'Omkar jaiswal', '9827134719', 'JARHAGAON, Barela takhatpur', 'Barela takhatpur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-09T19:24:27', 'Vidyasagar Sahu', '9630649877', 'Bodtara Kala,Lormi', 'Bodtara Kala,Lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T16:12:25', 'Rajesh dadsena', '9981169843', 'Lormi', 'Lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T16:31:21', 'Lokesh Studio Pathariya', '6264939760', 'PITHAMPUR DHARMPURA, Pathariya', 'Pathariya', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T18:32:27', 'Rahul sahu', '6261032703', 'Mugeli', 'Mugeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T18:40:02', 'Chitrakant Jaiswal', '6267881926', 'Thakurikapa', 'Thakurikapa', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T18:41:19', 'Deepak jaiswal', '9131109043', 'Takhtpur', 'Takhtpur', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T18:46:52', 'Nilesh sahu', '9516661688', 'BAWLI SARGAO, Gondkhamhi', 'Gondkhamhi', 'Studio', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-10T18:48:41', 'Hariom Sahu', '9111531817', 'Bilaspur', 'Bilaspur', 'Freelancer, Video Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T18:49:44', 'Sanjay jaiswal', '7697202282', 'SANWADABARA, Takhatpur', 'SANWADABARA, Takhatpur', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T18:53:53', 'Monu', '9617486811', 'BORDHAPARA, Mungeli', 'Mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T18:59:56', 'Ram kumar Sahu', '9770616123', 'Gidha', 'Gidha', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T19:01:10', 'Komal Jaiswal photography', '9340441125', 'Lormi', 'Lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T19:04:32', 'Sumil Dhuri', '9977305939', 'Mungeli', 'Mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-10T19:18:04', 'Rahul Mehar', '8719071814', 'Takhatpur', 'Takhatpur', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T20:01:33', 'RUPESH SONKAR', '9589685081', 'KASTURBA SCHOOL KE SAMNE, MUNGELI', 'MUNGELI', 'Album Designer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T20:14:18', 'Kittu sahu', '9981132867', 'Mungeli', 'Mungeli', 'Freelancer, Studio, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T20:24:10', 'AALOK JAISWAL', '8103876074', 'KHAMHARDIH, RAMBODH, MUNGELI', 'MUNGELI', 'Freelancer, Studio, Album Designer, Photo Editor, Video Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T20:31:11', 'Dharmendra sahu', '7067048646', 'BILASPUR ROAD, KARHI (MUNGELI)', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T20:35:50', 'Pramod Dhruw', '7489179327', 'MUNGELI, Pathariya', 'Pathariya', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T20:37:32', 'Abhishek', '9131366450', 'BADA BAZA, NEAR GURUDWARA, Chhattisgarh bilha', 'Chhattisgarh bilha', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T20:48:51', 'Mr album and studio', '9827304574', 'Bilaspur', 'Bilaspur', 'Album Designer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T21:13:33', 'Sanju sahu', '6265503872', 'Mungeli jarhagaon', 'Mungeli jarhagaon', 'Studio', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-10T21:14:09', 'Vikas kaushik', '7389082806', 'Bilaspur', 'Bilaspur', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T21:48:05', 'Parmeshwar sahu', '6263467948', 'Ghosarra, Chhatan', 'Ghosarra, Chhatan', 'Freelancer, Studio, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-10T22:20:49', 'KISHAN SINGH', '7974207857', 'KHAPRI KALA, Mungeli', 'Mungeli chhattisgarh', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-10T22:41:02', 'Yogendra Rajput', '6267990593', 'Sambalpur', 'Sambalpur', 'Freelancer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-11T12:05:33', 'Rajesh Yadav', '8815884940', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-11T12:05:42', 'Sumit jaiswal', '9301143922', 'Takhatpur', 'Takhatpur', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-11T12:42:56', 'Vicky Bhaskar', '9098020064', 'Takhatpur', 'Takhatpur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-11T13:04:09', 'Riyansh Digital Studio', '9399243545', 'KHAMHI, Bilaspur', 'Bilaspur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-11T13:29:01', 'Rk studio', '9752285166', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-11T18:27:40', 'Ajay anant', '7772984575', 'MUNGELI ROAD, Pandariya dist kabirdham', 'Pandariya dist kabirdham', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-11T19:27:04', 'Rajesh Yadav', '7489713796', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T07:52:54', 'Khumeshwar sahu', '9203273710', 'Mungeli', 'Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T10:09:11', 'Eluram', '8770736992', 'old bus stand near civil court mungeli', 'Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T11:05:53', 'Som markam', '8269751347', 'DINDORI, Takhatpur', 'Takhatpur', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T14:46:15', 'aman jogi', '8462998664', 'pandariya', 'pandariya', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T16:16:36', 'kishan sahu', '9131611499', 'GURDWARA CHOWK, dharampura', 'dharampura', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T16:28:47', 'Sonkar Videoj Mungeli', '8109801600', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T16:44:50', 'Satish kumar', '9752621194', 'Bodhapara', 'Bodhapara', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T17:21:42', 'Laukesh photography', '9301879697', 'Mungeli', 'Mungeli', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T17:42:18', 'Nikhil sahu', '9302100449', 'SHARDHA ( LORMI ), Jarhagaon mungeli', 'Jarhagaon mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-12T18:51:24', 'Manish', '7909881681', 'main road dindauri (lormi), Phulwari kala', 'Phulwari kala', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T11:25:35', 'Chandresh Kumar', '9111541457', 'Khamhi siltra', 'Khamhi siltra', 'Freelancer, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T11:42:40', 'Devi singh rajput', '9617812349', 'Jhaphal, lormi', 'Jhaphal, lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T12:59:02', 'Chhotu Sahu', '9165439500', 'Junapara (lormi)', 'Junapara (lormi)', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T13:26:58', 'Aman patel', '7805980198', 'Bilaspur', 'Bilaspur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T14:06:21', 'Sagar Patel', '8839325801', 'Baradwar', 'Baradwar', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T14:27:41', 'DASHANT SINGH BANJARE', '9131167835', 'MUNGELI', 'MUNGELI', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-13T14:29:06', 'Dev', '7694835206', 'Fasterpur', 'Fasterpur', 'Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T14:53:02', 'DEBOJEET PHOTOGRAPHY', '8103718494', 'MUNGELI', 'MUNGELI', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T15:53:58', 'Gulshan Patel', '9301206078', 'Bawli Sargaon', 'Bawli Sargaon', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T16:09:43', 'Ved rajput', '9893977585', 'Lormi', 'Lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T16:14:19', 'Rizwan khan', '7804806083', 'Mungeli', 'Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T16:44:08', 'Harish sahu', '9589349944', 'Mungeli', 'Mungeli', 'Freelancer, Album Designer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T16:57:31', 'Bhupendra patle', '9074748875', 'Mungeli', 'Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor, Content Creator', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T19:33:02', 'Bandhan studio mungeli', '8269161645', 'Mungeli', 'Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-13T20:48:49', 'Jitendra Kumar', '9589913876', 'Gram Gond Khamhi Bazar, Lormi, Mungeli, CG', 'Gram Gond Khamhi Bazar, Lormi, Mungeli, CG', 'Studio', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-14T08:35:22', 'Naresh kumar Banjara', '9165049198', 'Mungeli', 'Mungeli', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T10:01:28', 'Yogesh sahu', '9617534862', 'Mungeli', 'Mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T10:14:41', 'OMPRAKASH SAHU', '6264172286', 'SEMARSAL', 'SEMARSAL', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T11:22:47', 'Anish gupta', '9039369369', 'Bilaspur', 'Bilaspur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T11:41:05', 'Faleshwar sahu', '9644123770', 'Lormi,ghoghara', 'Lormi,ghoghara', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T11:54:32', 'Harsh Patel', '9144060008', 'Mungeli', 'Mungeli', 'Cinematographer Freelance', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:09:14', 'Naveen sahu', '9977265410', 'Ramgarh, Mungeli', 'Ramgarh, Mungeli', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:10:25', 'Anil Singh rajput', '7898112394', 'Lormi', 'Lormi', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:15:38', 'ARYAN PHOTOGRAPHY', '9691080655', 'Mungeli', 'Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:15:47', 'Bunty studio Pathariya', '6262818154', 'Pathariya', 'Pathariya', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:31:51', 'Gajendra', '6260941705', 'Mungeli', 'Mungeli', 'Video Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:53:22', 'Bhupendra Verma', '7974732270', 'Sambalpur', 'Sambalpur', 'Freelancer, Studio, Album Designer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:54:03', 'Aadarsh upadhyay', '8962732884', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T12:54:09', 'Dvarika', '6267226472', 'Lormi', 'Lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T13:07:26', 'Rakesh Kumar sahu', '6267639081', 'lormi', 'lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T14:35:56', 'Bhupesh jaiswal', '6261831326', 'Lormi', 'Lormi', 'Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T15:12:10', 'Prem singh', '8345955961', 'West Bengal kharagpur', 'West Bengal kharagpur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T16:57:23', 'Rajendra gendle', '9669300960', 'Pathriya mungeli', 'Pathriya mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:10:22', 'RAJA STUDIO', '9039723611', 'DASHRANGPUR', 'DASHRANGPUR', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:17:12', 'Bhairav sahu', '9630302366', 'Salhegori lormi', 'Salhegori lormi', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:19:48', 'Bhanu sahu', '9349788488', 'Mungeli', 'Mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:22:57', 'Mukesh manikpuri', '8103805923', 'Sambalpur, navagarh, bemetara 491340', 'Sambalpur, navagarh, bemetara 491340', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:26:00', 'Trishal gendle', '9691125698', 'Pathriya mungeli', 'Pathriya mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:39:52', 'Aadity Yadav', '9174573584', 'Mungeli', 'Mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:41:52', 'Umesh upadhyay', '9753006900', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T17:47:01', 'Raseshwar singh', '7489307553', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T18:00:59', 'Surendra studio', '9131040081', 'Lormi', 'Lormi', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T18:31:06', 'Nikesh Rajput', '8305323652', 'Pathariya', 'Pathariya', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-14T18:31:20', 'Satguru Digital World', '7898443442', 'Khamhariya Mungeli', 'Khamhariya Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T18:33:54', 'Khilesh Singh Rajput', '6260625898', 'Sargaon', 'Sargaon', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)'],
    ['2026-12-14T19:04:45', 'Suraj rajput', '9174024511', 'Bemetara', 'Bemetara', 'Freelancer, Studio, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T19:18:48', 'Mukesh Singroul', '7974426340', 'Girdhauna', 'Girdhauna', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T19:36:27', 'Satish kumar', '8234052753', 'Muchhel', 'Muchhel', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T19:40:56', 'Durgesh patel studio', '7772932353', 'Dindori lormi', 'Dindori lormi', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T19:47:53', 'Rakesh Singroul', '7974443088', 'Girdhouna', 'Girdhouna', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T19:59:23', 'Kedarnath sahu', '8878430333', 'Mungeli', 'Mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T20:00:26', 'Narayan sahu', '6268517325', 'Pajaniya lorami', 'Pajaniya lorami', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T20:05:04', 'Rahul Photography', '9098116866', 'Mungeli/Jhaliyapur', 'Mungeli/Jhaliyapur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T20:06:01', 'Ambe studio KoIsta', '7770855006', 'Bilaspur', 'Bilaspur', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T20:25:07', 'Gajendra Rajput', '7999461399', 'Pendri', 'Pendri', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T20:52:01', 'Manglu Singroul', '8966054019', 'Girdhona', 'Girdhona', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T21:32:32', 'Ramavtar Rajput (Rama Digital Studio)', '7509156280', 'Lamti', 'Lamti', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T21:33:06', 'SANJIV STUDIO', '8720811876', 'KAKEDI', 'KAKEDI', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T21:36:56', 'Akshay Kashyap', '7223809676', 'Mung', 'Mung', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T21:45:55', 'Yuvraj Kumar', '9893239729', 'Lormi', 'Lormi', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T21:57:44', 'Sagar rajak', '9893209712', 'Takhatpur', 'Takhatpur', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-14T22:09:35', 'Laxman', '7999512189', 'Mungeli', 'Mungeli', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T00:01:38', 'Lochan Sahu', '8963983949', 'Jarhagaon', 'Jarhagaon', 'Freelancer, Album Designer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T07:29:33', 'Pitambar kumar', '6261426774', 'Mungeli', 'Mungeli', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T07:39:17', 'Sonu Rajput', '9669375867', 'Dindori (Lormi)', 'Dindori (Lormi)', 'Freelancer, Studio', 'WS-103 Mungeli Excel से अपलोड (2x फॉर्म एंट्री मर्ज)', 'Sonu Rajput Studio'],
    ['2026-12-15T07:43:50', 'Thakur singh rajput', '6267207716', 'Jhulnakaka', 'Jhulnakaka', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T07:50:44', 'Rajesh Patel studio', '9575260290', 'Dindori Lormi', 'Dindori Lormi', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T08:01:45', 'Pradip Chandra', '9131584893', 'Amlidih', 'Amlidih', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T08:08:13', 'Navin Chandrakar', '8878528170', 'Bilaspur', 'Bilaspur', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T08:13:24', 'Satyanarayan sahu', '7999841724', 'Lormi', 'Lormi', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T08:21:41', 'PINECH KUMAR', '7024909549', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T09:53:26', 'Murti Ram sahu', '9755141964', 'Mungeli', 'Mungeli', 'Studio', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T10:04:06', 'Mahesh Sahu', '8819077920', 'Nawagarh', 'Nawagarh', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T10:12:23', 'Nilesh Paraste studio', '7999954242', 'Dindori lormi', 'Dindori lormi', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T11:37:20', 'Ashish Patel', '7898330980', 'Mungeli', 'Mungeli', 'Freelancer, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T11:56:34', 'Lavkesh sahu', '9131915396', 'Mungeli', 'Mungeli', 'Freelancer', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T12:17:49', 'Gaurav sahu', '9302199830', 'Dharampura', 'Dharampura', 'Freelancer, Studio, Album Designer, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T12:20:01', 'Pihu Printers kotri', '9753773832', 'Kotri', 'Kotri', 'Studio, Photo Editor', 'WS-103 Mungeli Excel से अपलोड'],
    ['2026-12-15T12:38:47', 'Anurag digital studio', '8818864597', 'Mungeli', 'Mungeli', 'Album Designer', 'WS-103 Mungeli Excel से अपलोड']
  ];

  function createMungeliWs103Workshop() {
    return {
      id: 'WS-103',
      categoryId: 'CAT-OFFLINE',
      mode: 'Offline',
      organizerType: 'Developer',
      organizerDeveloperId: 'DEV-101',
      organizerDealerId: '',
      organizerName: 'SD ALBUM (मुख्य डेवलपर)',
      contactNo: '7987498992',
      title: 'मुंगेली AI पावर एल्बम लाइव वर्कशॉप',
      city: 'MUNGELI',
      duration: '4 घंटे',
      venue: 'होटल पुनीत (Hotel Punit), मुंगेली',
      date: '2026-12-15',
      time: '11:00 AM - 03:00 PM',
      lat: 22.066111,
      lng: 81.684722,
      radiusMeters: 500,
      capacity: 150,
      status: 'Open'
    };
  }

  function applyHotelPunitCoordsFix(wsList) {
    (wsList || []).forEach(w => {
      if (!w) return;
      const isTarget = w.id === 'WS-103' || (String(w.date || '') === '2026-12-15' && /mungeli|मुंगेली|punit|पुनीत/i.test((w.city || '') + ' ' + (w.title || '') + ' ' + (w.venue || '')));
      if (!isTarget) return;
      const lat = Number(w.lat);
      const lng = Number(w.lng);
      const isBadOrOld =
        !lat || !lng ||
        (Math.abs(lat - 22.0797) < 0.01 && Math.abs(lng - 82.1409) < 0.01) ||
        (Math.abs(lat - 22.0652) < 0.002 && Math.abs(lng - 81.6869) < 0.003) ||
        (Math.abs(lat - 22.0358) < 0.02 || Math.abs(lng - 81.4105) < 0.05);
      if (isBadOrOld) {
        w.lat = 22.066111;
        w.lng = 81.684722;
        w.radiusMeters = Math.max(Number(w.radiusMeters) || 0, 500);
        w.updatedAt = new Date().toISOString();
      }
      if (/प्रीत|Preet/i.test(String(w.venue || ''))) {
        w.venue = 'होटल पुनीत (Hotel Punit), मुंगेली';
      }
      if (/बिलासपुर/i.test(String(w.title || '')) && /mungeli/i.test(String(w.city || ''))) {
        w.title = 'मुंगेली AI पावर एल्बम लाइव वर्कशॉप';
      }
    });
  }

  const MUNGELI_WS103_SHEET_RECOVERY = {
    'WS103-119': { status: 'Attended', attendanceMethod: 'Admin Manual (Sheet)', checkinAt: '2026-12-15T15:35:00.000Z', studio: 'MS Studio Nawagarh' },
    'WS103-120': { status: 'Attended', attendanceMethod: 'Admin Manual (Sheet)', checkinAt: '2026-12-15T15:35:00.000Z', studio: 'PARASTE Studio Dindori' },
    'WS103-121': { status: 'Attended', attendanceMethod: 'Admin Manual (Sheet)', checkinAt: '2026-12-15T15:35:00.000Z', studio: 'Ashish Album' },
    'WS103-123': { status: 'Attended', attendanceMethod: 'Admin Manual (Sheet)', checkinAt: '2026-12-15T15:35:00.000Z', studio: 'Gaurav Studio' },
    'WS103-125': { status: 'Attended', attendanceMethod: 'Admin Manual (Sheet)', checkinAt: '2026-12-15T15:35:00.000Z', studio: 'Anurag Digital Studio' },
    'WS103-118': { status: 'Absent', attendanceMethod: '', checkinAt: '', studio: '' },
    'WS103-122': { status: 'Absent', attendanceMethod: '', checkinAt: '', studio: '' },
    'WS103-124': { status: 'Absent', attendanceMethod: '', checkinAt: '', studio: '' }
  };

  function buildMungeliWs103Registrations() {
    if (!Array.isArray(MUNGELI_WS103_ROWS)) return [];
    return MUNGELI_WS103_ROWS.map((row, idx) => {
      const [createdAt, name, mobile, addr, clientCity, bizType, note, studio] = row;
      const id = 'WS103-' + String(idx + 1).padStart(3, '0');
      const pin = String(1000 + ((idx * 197 + 421) % 8999));
      const sheetPatch = MUNGELI_WS103_SHEET_RECOVERY[id] || null;
      return {
        id,
        name: name || '',
        mobile: mobile || '',
        clientCity: clientCity || 'Mungeli',
        address: addr || clientCity || 'Mungeli',
        state: 'CHHATTISGARH',
        email: '',
        studio: (sheetPatch && sheetPatch.studio) || studio || '',
        businessType: bizType || 'Studio',
        workshopId: 'WS-103',
        mode: 'Offline',
        city: 'MUNGELI',
        date: '2026-12-15',
        time: '11:00 AM - 03:00 PM',
        userId: mobile || id,
        pin,
        status: sheetPatch ? sheetPatch.status : 'Registered',
        attendanceMethod: sheetPatch ? sheetPatch.attendanceMethod : '',
        checkinAt: sheetPatch ? sheetPatch.checkinAt : '',
        purchased: false,
        finalAmount: 0,
        paidAmount: 0,
        balanceAmount: 0,
        payMode: '',
        dealerId: '',
        commissionAmount: 0,
        licenseKey: '',
        rescheduledFrom: '',
        note: note || 'WS-103 Mungeli Excel से अपलोड',
        regDate: String(createdAt || '2026-12-15').slice(0, 10),
        createdAt: createdAt || '2026-12-15T10:00:00'
      };
    });
  }

  function createDefaultData() {
    return {
      settings: {
        companySupportName: 'ANSH COLOR LAB, Bilaspur (C.G.) - SD ALBUM',
        whatsappNumber: '919111999801',
        upiId: '9111999801@ybl',
        emailScriptUrl: '',
        sendWelcomeEmail: true,
        bilaspurWs101Loaded: true,
        champaWs102Loaded: true,
        mungeliWs103Loaded: true,
        sampleFutureClearedV1: true
      },
      pricing: {
        mrp: 10000,
        offer1Enabled: true,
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
        offer4Title: 'केवल वर्कशॉप और मास्टर क्लास के दिन बुक करने पर अतिरिक्त छूट + 1 साल की फ्री एआई अपडेट',
        offer5Enabled: false,
        offer5Title: '',
        offer5Type: 'none',
        offer5Value: 0,
        offerNote: '',
        allowInstallment: true,
        installmentCount: 2,
        installmentDurationDays: 30
      },
      workshopPricing: {},
      items: [
        {
          id: 'ITM-1',
          name: 'AI POWER ALBUM (मुख्य सॉफ्टवेयर)',
          code: 'SD-AI-MAIN',
          enabled: true,
          pricing: null,
          workshopPricing: {},
          dealerCommonPrice: 5000,
          dealerCustomPrices: {}
        }
      ],
      categories: [
        {
          id: 'CAT-OFFLINE',
          name: 'आगामी वर्कशॉप',
          mode: 'Offline',
          typeLabel: 'ऑफलाइन हॉल प्रोग्राम',
          enabled: true,
          allowDeveloper: true,
          allowDealer: true
        },
        {
          id: 'CAT-ONLINE',
          name: 'मास्टर क्लास',
          mode: 'Online',
          typeLabel: 'ऑनलाइन',
          enabled: true,
          allowDeveloper: true,
          allowDealer: true
        }
      ],
      workshops: [
        createBilaspurWs101Workshop(),
        createChampaWs102Workshop(),
        createMungeliWs103Workshop()
      ],
      registrations: [
        ...buildBilaspurWs101Registrations(),
        ...buildChampaWs102Registrations(),
        ...buildMungeliWs103Registrations()
      ],
      expenseHeads: [
        { id: 'EH-1', name: 'भवन / हॉल किराया (Venue Rent)' },
        { id: 'EH-2', name: 'नाश्ता-पानी (Tea & Snacks)' },
        { id: 'EH-3', name: 'भोजन व्यवस्था (Lunch / Dinner)' },
        { id: 'EH-4', name: 'आना-जाना / ट्रैवलिंग (Travelling)' },
        { id: 'EH-5', name: 'प्रचार, बैनर व प्रोजेक्टर (Promotion)' }
      ],
      expenses: [],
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
      developers: [
        {
          id: 'DEV-101',
          name: 'SD ALBUM (मुख्य डेवलपर)',
          city: 'बिलासपुर',
          mobile: '9111999801',
          email: 'sdalbum@example.com',
          roleNote: 'सॉफ्टवेयर डेवलपमेंट व AI इंजन',
          status: 'Active'
        },
        {
          id: 'DEV-102',
          name: 'ANSH COLOR LAB (टेक्निकल डेवलपर)',
          city: 'बिलासपुर',
          mobile: '9111999804',
          email: 'anshcolorlab@example.com',
          roleNote: 'वर्कशॉप संचालन व तकनीकी सहायता',
          status: 'Active'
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
        { id: 'ADM-1', name: 'मुख्य सुपर एडमिन (SD ALBUM)', userId: 'admin', password: 'admin123', role: 'Super Admin', city: 'Bilaspur' },
        { id: 'ADM-2', name: 'मुख्य एडमिन', userId: 'ADMIN01', password: 'admin123', role: 'Admin', city: 'Bilaspur' }
      ],
      roles: getDefaultRolesList(),
      rolePermissions: getDefaultRolePermissions(),
      registrationMaster: getDefaultRegistrationMaster(),
      tokenBookings: [],
      followups: [],
      members: [],
      partySources: [],
      waTextTemplates: [],
      waMediaTemplates: [],
      waDeletedTemplates: []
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
  let wsTimelineFilter = 'upcoming';
  let wrSubTab = 'all';
  let _skipNextWorkshopFilterReset = false;
  let _repAutoPullAttempted = false;
  let _cloudPullPromise = null;
  let _cloudPullPendingFull = false;
  let _cloudPullPendingFeedback = false;
  let activePermGroupId = 'dashboard';
  let activeUserMgmtTab = 'permissions';
  let currentSlideIdx = 0;
  let slideInterval = null;
  let slidePlaying = true;
  let activePassRegId = null;
  let selectedPricingWsId = 'global';
  let selectedPricingItemId = 'ITM-1';
  let activePriceModeTab = 'enduser';
  let selectedSoftwareItemId = 'ITM-1';
  let _lastDupPopupMobile = '';
  let _lastPrefilledRepeatMobile = '';
  let adminInboxFilter = 'all';
  let activePartyHelpId = null;
  let lastSavedWsId = '';
  let selectedFollowupMemberKey = '';
  let _partyEditReturnCtx = null;
  let selectedWorkshopRepRegId = '';
  let workshopRepPage = 1;
  let followupRepPage = 1;
  let activeCustomerMasterTab = 'regular';
  let customerMasterPage = 1;
  let activeFuWaTextTplId = '';
  let activeFuWaMediaTplId = '';
  let _fuWaDraftTextByMember = {};
  let _fuWaLocalFileState = null;
  let _fuPrebuiltPngCache = { key: '', blob: null, promise: null };
  let _waMasterDraftFile = null;
  let _bootHadSavedStorage = false;
  let _bootInitialPullTimedOut = false;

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
      _bootHadSavedStorage = typeof window === 'undefined' || !/^https?:$/i.test((window.location && window.location.protocol) || '');
      const def = createDefaultData();
      recoverFollowupsFromTinyBackup(def);
      persistLocalSnapshot(def);
      return def;
    }

    try {
      _bootHadSavedStorage = true;
      const parsed = JSON.parse(raw);
      return migrateDB(parsed);
    } catch (e) {
      _bootHadSavedStorage = typeof window === 'undefined' || !/^https?:$/i.test((window.location && window.location.protocol) || '');
      const def = createDefaultData();
      recoverFollowupsFromTinyBackup(def);
      persistLocalSnapshot(def);
      return def;
    }
  }

  function migrateDB(parsed) {
    const def = createDefaultData();
    const out = Object.assign({}, def, parsed || {});
    out.settings = Object.assign({}, def.settings, out.settings || {});
    out.pricing = Object.assign({}, def.pricing, out.pricing || {});
    if (typeof out.pricing.offer4Title === 'string' && out.pricing.offer4Title.includes('रेगुलर क्लास')) {
      out.pricing.offer4Title = out.pricing.offer4Title.replace(/रेगुलर क्लास/g, 'मास्टर क्लास');
    }
    out.workshopPricing =
      parsed && parsed.workshopPricing && typeof parsed.workshopPricing === 'object' && !Array.isArray(parsed.workshopPricing)
        ? parsed.workshopPricing
        : {};
    out.categories = Array.isArray(parsed && parsed.categories) && parsed.categories.filter(Boolean).length
      ? parsed.categories
        .filter(Boolean)
        .map(c => {
          const item = Object.assign({
            typeLabel: c.typeLabel !== undefined ? c.typeLabel : (c.mode === 'Online' ? 'ऑनलाइन' : 'ऑफलाइन हॉल प्रोग्राम'),
            enabled: true,
            allowDeveloper: true,
            allowDealer: true
          }, c);
          if (typeof item.name === 'string' && item.name.includes('रेगुलर क्लास')) {
            item.name = item.name.replace(/रेगुलर क्लास/g, 'मास्टर क्लास');
          }
          return item;
        })
        .sort((a, b) => (a.mode === 'Offline' ? 0 : 1) - (b.mode === 'Offline' ? 0 : 1))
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

    const alreadyLoadedBilaspur = !!(parsed && parsed.settings && parsed.settings.bilaspurWs101Loaded);
    if (!alreadyLoadedBilaspur) {
      let targetWs = out.workshops.find(w => w.id === 'WS-101') || null;
      if (targetWs && (String(targetWs.title || '').includes('AI Photo Selection') || targetWs.date === '2026-12-11')) {
        const idx101 = out.workshops.findIndex(w => w.id === 'WS-101');
        const ws101Obj = createBilaspurWs101Workshop();
        out.workshops[idx101] = ws101Obj;
        targetWs = ws101Obj;
      }
      if (!targetWs) {
        targetWs = out.workshops.find(w => String(w.date || '') === '2026-11-19') || null;
      }
      if (!targetWs) {
        targetWs = createBilaspurWs101Workshop();
        out.workshops.unshift(targetWs);
      } else {
        if ((Number(targetWs.capacity) || 0) < 220) targetWs.capacity = 220;
        if (!targetWs.venue) targetWs.venue = 'होटल प्रीत (Hotel Preet), बिलासपुर';
      }

      out.registrations = out.registrations.map(r =>
        r.id === 'REG-1003' && r.workshopId === 'WS-101' && targetWs.id === 'WS-101' && out.workshops.some(w => w.id === 'WS-103')
          ? Object.assign({}, r, { workshopId: 'WS-103', city: 'ONLINE (All India)', date: '2026-12-16' })
          : r
      );

      const existingIds = new Set(out.registrations.map(r => r.id));
      const existingMobiles = new Set(out.registrations.map(r => String(r.mobile || '').trim()).filter(m => m.length === 10));
      buildBilaspurWs101Registrations().forEach(item => {
        const mappedItem = Object.assign({}, item, {
          workshopId: targetWs.id,
          mode: targetWs.mode || item.mode,
          city: targetWs.city || item.city,
          date: targetWs.date || item.date,
          time: targetWs.time || item.time
        });
        const dupMob = mappedItem.mobile && existingMobiles.has(mappedItem.mobile);
        if (!existingIds.has(mappedItem.id) && !dupMob) {
          out.registrations.push(mappedItem);
          existingIds.add(mappedItem.id);
          if (mappedItem.mobile) existingMobiles.add(mappedItem.mobile);
        }
      });
      out.settings.bilaspurWs101Loaded = true;
    }

    const alreadyLoadedChampa = !!(parsed && parsed.settings && parsed.settings.champaWs102Loaded);
    if (!alreadyLoadedChampa) {
      let targetWs2 = out.workshops.find(w => w.id === 'WS-102') || null;
      const isDefaultMungeliSample =
        targetWs2 &&
        String(targetWs2.title || '').includes('मुंगेली') &&
        String(targetWs2.venue || '').includes('HOTEL PUNIT');
      if (isDefaultMungeliSample) {
        const idx102 = out.workshops.findIndex(w => w.id === 'WS-102');
        const preservedId = !out.workshops.some(w => w.id === 'WS-107') ? 'WS-107' : nextId('WS', out.workshops);
        const oldMungeli = Object.assign({}, targetWs2, { id: preservedId });
        out.workshops.push(oldMungeli);
        const ws102Obj = createChampaWs102Workshop();
        out.workshops[idx102] = ws102Obj;
        targetWs2 = ws102Obj;
        out.registrations = out.registrations.map(r =>
          (r.id === 'REG-1001' || r.id === 'REG-1002') && r.workshopId === 'WS-102'
            ? Object.assign({}, r, { workshopId: preservedId })
            : r
        );
      } else if (
        targetWs2 &&
        !/janjgir|champa|जांजगीर|चांपा|चाम्पा/i.test((targetWs2.city || '') + ' ' + (targetWs2.title || '') + ' ' + (targetWs2.venue || ''))
      ) {
        const existingChampa = out.workshops.find(w =>
          /janjgir|champa|जांजगीर|चांपा|चाम्पा/i.test((w.city || '') + ' ' + (w.title || '') + ' ' + (w.venue || ''))
        );
        if (existingChampa) {
          targetWs2 = existingChampa;
        } else {
          const movedId = nextId('WS', out.workshops);
          const preservedUserWs = Object.assign({}, targetWs2, { id: movedId });
          const idx102 = out.workshops.findIndex(w => w.id === 'WS-102');
          out.workshops[idx102] = createChampaWs102Workshop();
          out.workshops.push(preservedUserWs);
          targetWs2 = out.workshops[idx102];
          out.registrations = out.registrations.map(r =>
            r.workshopId === 'WS-102' ? Object.assign({}, r, { workshopId: movedId }) : r
          );
        }
      }
      if (!targetWs2) {
        targetWs2 =
          out.workshops.find(w =>
            /janjgir|champa|जांजगीर|चांपा|चाम्पा/i.test((w.city || '') + ' ' + (w.title || '') + ' ' + (w.venue || ''))
          ) || null;
      }
      if (!targetWs2) {
        targetWs2 = createChampaWs102Workshop();
        const idx101 = out.workshops.findIndex(w => w.id === 'WS-101');
        if (idx101 >= 0) out.workshops.splice(idx101 + 1, 0, targetWs2);
        else out.workshops.push(targetWs2);
      } else {
        if ((Number(targetWs2.capacity) || 0) < 150) targetWs2.capacity = 150;
        if (!targetWs2.venue) targetWs2.venue = 'जांजगीर-चांपा वर्कशॉप हॉल (Champa)';
      }

      const existingIds2 = new Set(out.registrations.map(r => r.id));
      const existingWs2Mobiles = new Set(
        out.registrations
          .filter(r => r.workshopId === targetWs2.id)
          .map(r => String(r.mobile || '').trim())
          .filter(m => m.length === 10)
      );
      const pinByMobile = {};
      out.registrations.forEach(r => {
        const m = String(r.mobile || '').trim();
        if (m.length === 10 && r.pin && !pinByMobile[m]) pinByMobile[m] = r.pin;
      });
      buildChampaWs102Registrations().forEach(item => {
        const mappedItem = Object.assign({}, item, {
          workshopId: targetWs2.id,
          mode: targetWs2.mode || item.mode,
          city: targetWs2.city || item.city,
          date: targetWs2.date || item.date,
          time: targetWs2.time || item.time,
          pin: item.mobile && pinByMobile[item.mobile] ? pinByMobile[item.mobile] : item.pin
        });
        const dupMobInWs2 = mappedItem.mobile && existingWs2Mobiles.has(mappedItem.mobile);
        if (!existingIds2.has(mappedItem.id) && !dupMobInWs2) {
          out.registrations.push(mappedItem);
          existingIds2.add(mappedItem.id);
          if (mappedItem.mobile) existingWs2Mobiles.add(mappedItem.mobile);
        }
      });
      out.settings.champaWs102Loaded = true;
    }

    const mungeliRev = Number((parsed && parsed.settings && parsed.settings.mungeliWs103Rev) || (parsed && parsed.settings && parsed.settings.mungeliWs103Loaded ? 1 : 0));
    if (mungeliRev < 2) {
      let targetWs3 =
        out.workshops.find(w => w.id === 'WS-103') ||
        out.workshops.find(
          w =>
            String(w.date || '') === '2026-12-15' &&
            /mungeli|मुंगेली|punit|पुनीत/i.test((w.city || '') + ' ' + (w.title || '') + ' ' + (w.venue || ''))
        ) ||
        null;
      if (!targetWs3) {
        targetWs3 = createMungeliWs103Workshop();
        out.workshops.push(targetWs3);
      } else {
        if ((Number(targetWs3.capacity) || 0) < 150) targetWs3.capacity = 150;
      }
      const existingIds3 = new Set(out.registrations.map(r => r.id));
      const existingWs3Mobiles = new Set(
        out.registrations
          .filter(r => r.workshopId === targetWs3.id)
          .map(r => String(r.mobile || '').trim())
          .filter(m => m.length === 10)
      );
      const existingWs3ByMob = {};
      out.registrations.forEach(r => {
        if (r && r.workshopId === targetWs3.id && r.mobile) {
          const m = String(r.mobile).trim();
          if (m.length === 10 && !existingWs3ByMob[m]) existingWs3ByMob[m] = r;
        }
      });
      const pinByMob3 = {};
      out.registrations.forEach(r => {
        const m = String(r.mobile || '').trim();
        if (m.length === 10 && r.pin && !pinByMob3[m]) pinByMob3[m] = r.pin;
      });
      buildMungeliWs103Registrations().forEach(item => {
        const mappedItem = Object.assign({}, item, {
          workshopId: targetWs3.id,
          mode: targetWs3.mode || item.mode,
          city: targetWs3.city || item.city,
          date: targetWs3.date || item.date,
          time: targetWs3.time || item.time,
          pin: item.mobile && pinByMob3[item.mobile] ? pinByMob3[item.mobile] : item.pin
        });
        const dupMobInWs3 = mappedItem.mobile && existingWs3Mobiles.has(mappedItem.mobile);
        if (!existingIds3.has(mappedItem.id) && !dupMobInWs3) {
          out.registrations.push(mappedItem);
          existingIds3.add(mappedItem.id);
          if (mappedItem.mobile) {
            existingWs3Mobiles.add(mappedItem.mobile);
            existingWs3ByMob[mappedItem.mobile] = mappedItem;
          }
        } else if (mappedItem.mobile && existingWs3ByMob[mappedItem.mobile]) {
          const cur = existingWs3ByMob[mappedItem.mobile];
          if (mappedItem.studio && !cur.studio) cur.studio = mappedItem.studio;
          if (mappedItem.clientCity && mappedItem.clientCity !== cur.clientCity && mappedItem.clientCity.toLowerCase().includes(String(cur.clientCity || '').toLowerCase())) {
            cur.clientCity = mappedItem.clientCity;
          }
          if (mappedItem.address && mappedItem.address !== cur.address && (!cur.address || cur.address === cur.clientCity || (cur.clientCity && mappedItem.address.toLowerCase().includes(String(cur.clientCity).toLowerCase())))) {
            cur.address = mappedItem.address;
          }
        }
      });
      out.settings.mungeliWs103Loaded = true;
      out.settings.mungeliWs103Rev = 2;
    }
    if (Number((parsed && parsed.settings && parsed.settings.mungeliWs103Rev) || 0) < 3) {
      out.registrations.forEach(r => {
        if (!r || !r.id) return;
        const patch = MUNGELI_WS103_SHEET_RECOVERY[r.id];
        if (!patch) return;
        if (!r.status || r.status === 'Registered') {
          r.status = patch.status;
          if (patch.attendanceMethod) r.attendanceMethod = patch.attendanceMethod;
          if (patch.checkinAt) r.checkinAt = patch.checkinAt;
          if (patch.studio && !r.studio) r.studio = patch.studio;
          r.updatedAt = '2026-12-15T15:35:00.000Z';
        }
      });
      out.settings.mungeliWs103Rev = 3;
    }
    applyHotelPunitCoordsFix(out.workshops);
    out.expenseHeads = Array.isArray(out.expenseHeads) ? out.expenseHeads.filter(Boolean) : def.expenseHeads;
    out.expenses = Array.isArray(out.expenses) ? out.expenses.filter(Boolean) : def.expenses;
    out.dealers = Array.isArray(out.dealers) ? out.dealers.filter(Boolean) : def.dealers;
    out.developers = Array.isArray(out.developers) && out.developers.length ? out.developers.filter(Boolean) : def.developers;
    out.partners = Array.isArray(out.partners) ? out.partners.filter(Boolean) : def.partners;
    out.staff = Array.isArray(out.staff) ? out.staff.filter(Boolean) : def.staff;
    out.staffPayments = Array.isArray(out.staffPayments) ? out.staffPayments.filter(Boolean) : def.staffPayments;
    out.ledger = Array.isArray(out.ledger) ? out.ledger.filter(Boolean) : def.ledger;
    out.helpRequests = Array.isArray(out.helpRequests) ? out.helpRequests.filter(Boolean) : def.helpRequests;
    out.tokenBookings = Array.isArray(out.tokenBookings) ? out.tokenBookings.filter(Boolean) : [];
    out.followups = Array.isArray(out.followups) ? out.followups.filter(Boolean) : [];
    recoverFollowupsFromTinyBackup(out);
    out.waTextTemplates = Array.isArray(out.waTextTemplates) ? out.waTextTemplates.filter(t => t && !t.deleted) : [];
    out.waMediaTemplates = Array.isArray(out.waMediaTemplates) ? out.waMediaTemplates.filter(m => m && !m.deleted) : [];
    out.waDeletedTemplates = Array.isArray(out.waDeletedTemplates) ? out.waDeletedTemplates.filter(Boolean) : [];
    out.members = Array.isArray(out.members) ? out.members.filter(Boolean) : [];
    const LEGACY_SEEDED_SOURCES = new Set([
      'registration', 'reg', 'whatsapp registration', 'wa reg',
      'फोटोग्राफर संघ', 'photographer sangh', 'whatsapp ग्रुप',
      'whatsapp group', 'manual entry', 'manual'
    ]);
    out.partySources = Array.isArray(out.partySources) ? out.partySources.filter(Boolean) : [];
    if (!out.settings.dataSourceMasterV1) {
      const usedMemberSrcs = new Set(
        out.members.map(m => String((m && m.dataSource) || '').trim().toLowerCase()).filter(Boolean)
      );
      out.partySources = out.partySources.filter(s => {
        const low = String(s || '').trim().toLowerCase();
        return low && (!LEGACY_SEEDED_SOURCES.has(low) || usedMemberSrcs.has(low));
      });
      out.members.forEach(m => {
        const ms = String((m && m.dataSource) || '').trim();
        if (ms && !out.partySources.some(s => String(s || '').trim().toLowerCase() === ms.toLowerCase())) {
          out.partySources.push(ms);
        }
      });
      out.settings.dataSourceMasterV1 = true;
    }
    if (!out.settings.dataSourceMasterV2) {
      out.members.forEach(m => {
        if (m && m.dataSource) m.dataSource = normalizePartyDataSource(m.dataSource);
      });
      out.registrations.forEach(r => {
        if (r && r.dataSource) r.dataSource = normalizePartyDataSource(r.dataSource);
      });
      const normPs = [];
      const seenPs = new Set();
      out.partySources.forEach(s => {
        const val = normalizePartyDataSource(s);
        const low = val.toLowerCase();
        if (!val || seenPs.has(low)) return;
        seenPs.add(low);
        normPs.push(val);
      });
      out.partySources = normPs;
      out.settings.dataSourceMasterV2 = true;
    }
    syncMembersFromRegistrations(out, true);
    deduplicateMembersList(out);

    // Never auto-delete workshops in existing user DBs; auto-recover any missing workshop referenced by existing registrations!
    const existingWsIds = new Set(out.workshops.map(w => w.id));
    const missingWsMap = {};
    out.registrations.forEach(r => {
      const wid = String((r && r.workshopId) || '').trim();
      if (!wid || existingWsIds.has(wid)) return;
      if (!missingWsMap[wid]) {
        const isMungeliDec15 = String(r.date || '') === '2026-12-15' && /mungeli|मुंगेली|bilaspur/i.test(String(r.city || '') + ' ' + String(r.clientCity || ''));
        missingWsMap[wid] = {
          id: wid,
          categoryId: r.categoryId || (r.mode === 'Online' ? 'CAT-ONLINE' : 'CAT-OFFLINE'),
          mode: r.mode || 'Offline',
          organizerType: 'Developer',
          organizerName: 'ANSH COLOR LAB',
          contactNo: out.settings.whatsappNumber || '9111999801',
          title: isMungeliDec15 ? 'मुंगेली लाइव वेडिंग एल्बम वर्कशॉप' : `${r.city || 'वर्कशॉप'} (${r.date || ''})`,
          city: r.city || (isMungeliDec15 ? 'MUNGELI (C.G.)' : r.clientCity || 'BILASPUR'),
          duration: r.mode === 'Online' ? 'एक घंटा' : '4 घंटे',
          venue: isMungeliDec15 ? 'HOTEL PUNIT, NEAR VAISHNAV HOTEL CHOWK' : (r.city || 'Workshop Hall'),
          date: r.date || getTodayIsoLocal(),
          time: r.time || '11:00 AM - 03:00 PM',
          lat: 22.0652,
          lng: 81.6869,
          radiusMeters: 300,
          capacity: 150,
          status: 'Open'
        };
      }
    });
    Object.values(missingWsMap).forEach(recWs => {
      out.workshops.push(recWs);
    });
    out.settings.sampleFutureClearedV1 = true;
    if (!out.settings.upiId) out.settings.upiId = '9111999801@ybl';
    out.admins = Array.isArray(out.admins) && out.admins.length
      ? out.admins
        .filter(a => a && !/^(dealer|डीलर)/i.test(String(a.role || '').trim()))
        .map(a => Object.assign({}, a, {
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

    ensureRolesInitialized(out);
    ensureItemsInitialized(out);
    out.registrationMaster = normalizeRegistrationMasterConfig(out.registrationMaster);
    saveDB(out);
    return out;
  }

  let _cloudSyncState = 'local'; // local | connecting | synced | auth_needed | quota | error
  let _cloudFs = null;
  let _cloudAuth = null;
  let _cloudPushTimer = null;
  let _isApplyingCloudPull = false;
  let _pendingCloudPushQueued = false;
  let _cloudInitialPullOk = false;
  let _cloudFullPublicColsLoaded = false;
  let _cloudQuotaExhausted = false;
  let _cloudLastColError = '';
  let _cloudLastRegCount = null;
  let _lastPullAt = 0;
  let _lastPubStateSig = '';
  let _lastPermsSig = '';
  const _lastBannerSigs = {};
  const _sessionBootIso = new Date().toISOString();
  const PENDING_CLOUD_KEY = 'ai_power_pending_cloud_v1';
  const _cloudKnownIds = {};
  const _cloudLastSig = {};
  const _queriedMobilesCache = {};

  const PUBLIC_REG_UPDATE_KEYS = [
    'status', 'attendanceMethod', 'checkinAt', 'pin', 'email', 'studio',
    'address', 'clientCity', 'state', 'tokenPending', 'tokenPaid', 'tokenAmount',
    'tokenUtr', 'purchased', 'finalAmount', 'paidAmount', 'balanceAmount',
    'allowInstallment', 'installmentCount', 'installmentDurationDays',
    'installmentSchedule', 'payMode', 'licenseKey', 'bookingRate',
    'name', 'businessType', 'businessTypes', 'businessOther',
    'customerCategory', 'isRegularClient', 'dataSource', 'sourceDetail', 'updatedAt'
  ];

  const PUBLIC_MEM_UPDATE_KEYS = [
    'name', 'pin', 'email', 'studio', 'address', 'clientCity', 'state',
    'businessType', 'businessTypes', 'businessOther',
    'customerCategory', 'isRegularClient', 'dataSource', 'sourceDetail', 'note', 'updatedAt'
  ];

  function pickAllowedFields(item, keys) {
    const out = {};
    keys.forEach(k => {
      if (item && item[k] !== undefined) out[k] = JSON.parse(JSON.stringify(item[k]));
    });
    return out;
  }

  function pickPublicRegUpdateFields(item) {
    return pickAllowedFields(item, PUBLIC_REG_UPDATE_KEYS);
  }

  function pickPublicMemUpdateFields(item) {
    return pickAllowedFields(item, PUBLIC_MEM_UPDATE_KEYS);
  }

  function buildWaTemplateDocsList(src) {
    const t = src || db || {};
    const delMap = {};
    (Array.isArray(t.waDeletedTemplates) ? t.waDeletedTemplates : []).forEach(d => {
      if (d && d.id) delMap[String(d.id)] = d;
    });
    const out = [];
    (Array.isArray(t.waTextTemplates) ? t.waTextTemplates : []).forEach(x => {
      if (!x || !x.id) return;
      out.push(Object.assign({}, x, { kind: 'text' }));
    });
    (Array.isArray(t.waMediaTemplates) ? t.waMediaTemplates : []).forEach(x => {
      if (!x || !x.id) return;
      out.push(Object.assign({}, x, { kind: 'media' }));
    });
    Object.values(delMap).forEach(d => {
      if (!out.some(o => String(o.id) === String(d.id))) out.push(d);
    });
    return out;
  }

  function applyWaTemplateDocsList(src, docs) {
    const t = src || db;
    if (!t || !Array.isArray(docs) || !docs.length) return;
    const byId = {};
    buildWaTemplateDocsList(t).forEach(item => {
      if (item && item.id) byId[String(item.id)] = item;
    });
    docs.forEach(docItem => {
      if (!docItem || !docItem.id) return;
      const sid = String(docItem.id);
      const prev = byId[sid];
      if (!prev) {
        byId[sid] = docItem;
      } else {
        const pt = String(prev.updatedAt || prev.deletedAt || prev.createdAt || '');
        const ct = String(docItem.updatedAt || docItem.deletedAt || docItem.createdAt || '');
        byId[sid] = ct >= pt ? Object.assign({}, prev, docItem) : Object.assign({}, docItem, prev);
      }
    });
    const nextText = [];
    const nextMedia = [];
    const nextDel = [];
    Object.values(byId).forEach(item => {
      if (!item || !item.id) return;
      if (item.deleted) nextDel.push(item);
      else if (item.kind === 'media') nextMedia.push(item);
      else if (item.kind === 'text') nextText.push(item);
    });
    t.waTextTemplates = nextText;
    t.waMediaTemplates = nextMedia;
    t.waDeletedTemplates = nextDel;
  }

  function docSig(item) {
    try { return JSON.stringify(item); } catch (e) { return ''; }
  }

  function recordCloudSigs(col, docs) {
    if (!_cloudLastSig[col]) _cloudLastSig[col] = {};
    (docs || []).forEach(d => {
      if (d && d.id) _cloudLastSig[col][String(d.id)] = docSig(d);
    });
  }

  function computeWsPublicCountsMap() {
    const map = {};
    (db.registrations || []).forEach(r => {
      if (r && r.workshopId) map[r.workshopId] = (map[r.workshopId] || 0) + 1;
    });
    return map;
  }

  function addPendingCloudIds(col, items) {
    try {
      const cur = JSON.parse(localStorage.getItem(PENDING_CLOUD_KEY) || '[]');
      const seen = new Set(cur.map(x => x.col + ':' + x.id));
      (items || []).forEach(it => {
        if (it && it.id) {
          const k = col + ':' + it.id;
          if (!seen.has(k)) {
            seen.add(k);
            cur.push({ col, id: String(it.id) });
          }
        }
      });
      localStorage.setItem(PENDING_CLOUD_KEY, JSON.stringify(cur.slice(-200)));
    } catch (e) { }
  }

  function clearPendingCloudId(col, id) {
    try {
      const cur = JSON.parse(localStorage.getItem(PENDING_CLOUD_KEY) || '[]');
      const next = cur.filter(x => !(x.col === col && x.id === String(id)));
      localStorage.setItem(PENDING_CLOUD_KEY, JSON.stringify(next));
    } catch (e) { }
  }

  async function flushPendingCloudQueue() {
    if (!_cloudFs || _cloudQuotaExhausted) return;
    let queue = [];
    try { queue = JSON.parse(localStorage.getItem(PENDING_CLOUD_KEY) || '[]'); } catch (e) { queue = []; }
    if (!Array.isArray(queue) || !queue.length) return;
    for (let i = 0; i < queue.length; i++) {
      const entry = queue[i];
      if (!entry || !entry.col || !entry.id) continue;
      const allItems = entry.col === 'waTemplates'
        ? buildWaTemplateDocsList(db)
        : (Array.isArray(db[entry.col]) ? db[entry.col] : []);
      const item = allItems.find(x => String(x && x.id) === String(entry.id));
      if (!item) {
        clearPendingCloudId(entry.col, entry.id);
        continue;
      }
      try {
        const ref = _cloudFs.collection(entry.col).doc(String(item.id));
        const isFbAdmQ = !!(_cloudAuth && _cloudAuth.currentUser);
        if (!isFbAdmQ && (entry.col === 'registrations' || entry.col === 'members')) {
          const upd = entry.col === 'members' ? pickPublicMemUpdateFields(item) : pickPublicRegUpdateFields(item);
          try {
            await ref.update(upd);
          } catch (uErr) {
            if (uErr && uErr.code === 'not-found') {
              await ref.set(JSON.parse(JSON.stringify(item)), { merge: true });
            } else {
              throw uErr;
            }
          }
        } else {
          await ref.set(JSON.parse(JSON.stringify(item)), { merge: true });
        }
        if (!_cloudKnownIds[entry.col]) _cloudKnownIds[entry.col] = new Set();
        if (!_cloudLastSig[entry.col]) _cloudLastSig[entry.col] = {};
        _cloudKnownIds[entry.col].add(String(item.id));
        _cloudLastSig[entry.col][String(item.id)] = docSig(item);
        clearPendingCloudId(entry.col, entry.id);
      } catch (err) {
        if (isFirestoreQuotaErr(err)) {
          _cloudQuotaExhausted = true;
          updateCloudSyncBadges('⚠️ Cloud कोटा पूर्ण (1:30 PM रीसेट / Blaze)', 'badge-amber');
          break;
        }
      }
    }
  }

  async function syncCloudRecordsForMobile(mobile, force) {
    const mob = String(mobile || '').replace(/\D/g, '').slice(-10);
    if (mob.length !== 10 || !_cloudFs || _cloudQuotaExhausted || _cloudFullPublicColsLoaded) return false;
    if (!force && _queriedMobilesCache[mob]) return true;
    try {
      const cols = ['registrations', 'members', 'tokenBookings', 'helpRequests'];
      for (let i = 0; i < cols.length; i++) {
        const col = cols[i];
        const snap = await _cloudFs.collection(col).where('mobile', '==', mob).get();
        const docs = [];
        if (!_cloudKnownIds[col]) _cloudKnownIds[col] = new Set();
        snap.forEach(doc => {
          _cloudKnownIds[col].add(doc.id);
          const rawData = doc.data() || {};
          docs.push(Object.assign({}, rawData, { id: rawData.id || doc.id }));
        });
        if (docs.length) {
          recordCloudSigs(col, docs);
          db[col] = mergeCloudDocsById(db[col], docs);
        }
      }
      _queriedMobilesCache[mob] = true;
      syncMembersFromRegistrations(db, true);
      persistLocalSnapshot(db);
      return true;
    } catch (err) {
      if (isFirestoreQuotaErr(err)) {
        _cloudQuotaExhausted = true;
        updateCloudSyncBadges('⚠️ Cloud कोटा पूर्ण (1:30 PM रीसेट / Blaze)', 'badge-amber');
      }
      return false;
    }
  }

  function isFirestoreQuotaErr(err) {
    if (!err) return false;
    const code = String(err.code || '').toLowerCase();
    const msg = String(err.message || '');
    return code === 'resource-exhausted' || /quota|429|resource-exhausted/i.test(msg);
  }

  function sha256Hex(str) {
    const bytes = unescape(encodeURIComponent(String(str)));
    const len = bytes.length;
    const words = [];
    for (let i = 0; i < len; i++) {
      words[i >> 2] |= (bytes.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
    }
    words[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
    words[(((len + 8) >> 6) << 4) + 15] = len * 8;
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));
    const w = new Array(64);
    for (let i = 0; i < words.length; i += 16) {
      for (let t = 0; t < 16; t++) w[t] = words[i + t] | 0;
      for (let t = 16; t < 64; t++) {
        const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
        const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H = [(H[0] + a) | 0, (H[1] + b) | 0, (H[2] + c) | 0, (H[3] + d) | 0,
      (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
    }
    return H.map(x => ('00000000' + (x >>> 0).toString(16)).slice(-8)).join('');
  }

  function randomSaltHex() {
    try {
      const arr = new Uint8Array(8);
      window.crypto.getRandomValues(arr);
      return Array.from(arr).map(b => ('0' + b.toString(16)).slice(-2)).join('');
    } catch (e) {
      return Math.random().toString(16).slice(2) + Date.now().toString(16);
    }
  }

  function hashAdminPassword(password, salt) {
    let cur = String(salt || '') + ':' + String(password || '');
    for (let i = 0; i < 1024; i++) cur = sha256Hex(cur);
    return cur;
  }

  function buildAdminAuthVerifiers(adminsList, prevVerifiers) {
    const prevList = Array.isArray(prevVerifiers) ? prevVerifiers : [];
    return (Array.isArray(adminsList) ? adminsList : []).filter(a => a && a.userId).map(a => {
      const uidLower = String(a.userId || a.username || '').toLowerCase();
      const prev = prevList.find(v => (a.id && v.id === a.id) || String(v.userId || '').toLowerCase() === uidLower);
      const pwd = String(a.password || a.pass || '');
      const keepSame = !!(prev && prev.salt && prev.hash && hashAdminPassword(pwd, prev.salt) === prev.hash);
      const salt = keepSame ? prev.salt : randomSaltHex();
      const hash = keepSame ? prev.hash : hashAdminPassword(pwd, salt);
      return {
        id: a.id || (prev && prev.id) || ('ADM-' + uidLower),
        userId: String(a.userId || a.username || ''),
        name: String(a.name || ''),
        mobile: String(a.mobile || ''),
        role: String(a.role || 'Admin'),
        city: String(a.city || ''),
        salt,
        hash,
        ver: 1,
        updatedAt: String(a.updatedAt || (prev && prev.updatedAt) || new Date().toISOString())
      };
    });
  }

  function verifiersMatchAdmins(adminsList, verifiers) {
    const list = (Array.isArray(adminsList) ? adminsList : []).filter(a => a && a.userId);
    const vList = Array.isArray(verifiers) ? verifiers : [];
    if (list.length !== vList.length) return false;
    return list.every(a => {
      const v = vList.find(x => (a.id && x.id === a.id) || String(x.userId || '').toLowerCase() === String(a.userId || '').toLowerCase());
      const vRole = String((v && v.role) || 'Admin');
      const aRole = String(a.role || 'Admin');
      return !!(v && v.salt && v.hash && vRole === aRole && hashAdminPassword(String(a.password || ''), v.salt) === v.hash);
    });
  }

  function refreshLocalAdminVerifiers() {
    db.settings = db.settings || {};
    db.settings.adminAuthVerifiers = buildAdminAuthVerifiers(db.admins, db.settings.adminAuthVerifiers);
    db.settings.adminAuthUpdatedAt = new Date().toISOString();
  }

  const FIREBASE_WEB_CONFIG = {
    apiKey: 'AIzaSyC4hq2I9IDfMr4Bm_ER3Ii2sFmCxcojgpA',
    authDomain: 'ai-power-album-ii.firebaseapp.com',
    projectId: 'ai-power-album-ii',
    storageBucket: 'ai-power-album-ii.firebasestorage.app',
    messagingSenderId: '362841356703',
    appId: '1:362841356703:web:11a168c627b8e5edaea5aa',
    measurementId: 'G-GKRNQXP8VE'
  };

  function updateCloudSyncBadges(statusText, badgeColorCls) {
    const pill = $('cloudSyncPill');
    if (pill) pill.textContent = statusText;
    const badge = $('cloudSyncStatusBadge');
    if (badge) {
      badge.textContent = 'स्टेटस: ' + statusText;
      badge.className = 'badge ' + (badgeColorCls || 'badge-blue');
    }
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Load failed: ' + src));
      document.head.appendChild(s);
    });
  }

  function mergeCloudDocsById(localArr, cloudDocs) {
    const map = {};
    (Array.isArray(localArr) ? localArr : []).forEach(item => {
      if (item && item.id) map[item.id] = item;
    });
    (cloudDocs || []).forEach(docItem => {
      if (!docItem || !docItem.id) return;
      const prev = map[docItem.id];
      if (!prev) {
        map[docItem.id] = docItem;
      } else {
        const pt = String(prev.updatedAt || prev.checkinAt || prev.createdAt || '');
        const ct = String(docItem.updatedAt || docItem.checkinAt || docItem.createdAt || '');
        map[docItem.id] = ct >= pt ? Object.assign({}, prev, docItem) : Object.assign({}, docItem, prev);
      }
    });
    return Object.values(map);
  }

  const BANNER_SETTING_DOC_MAP = {
    dashboardBannerDataUrl: 'banner_main',
    dashboardSideBannerDataUrl: 'banner_side',
    dashboardEventBannerDataUrl: 'banner_event'
  };

  function stripLargeSettingsForState(settingsObj) {
    const out = Object.assign({}, settingsObj || {});
    Object.keys(BANNER_SETTING_DOC_MAP).forEach(k => {
      delete out[k];
    });
    return out;
  }

  function getCleanRolesForCloud(rolesArr) {
    return (Array.isArray(rolesArr) ? rolesArr : []).map(r => {
      if (!r || typeof r !== 'object') return r;
      const copy = Object.assign({}, r);
      delete copy._localPendingSync;
      return copy;
    });
  }

  function buildPublicStateCloudPayload(src) {
    const t = src || {};
    return {
      settings: stripLargeSettingsForState(t.settings),
      pricing: t.pricing || {},
      workshopPricing: t.workshopPricing || {},
      items: t.items || [],
      roles: getCleanRolesForCloud(t.roles),
      rolePermissions: t.rolePermissions || {},
      registrationMaster: t.registrationMaster || getDefaultRegistrationMaster(),
      partySources: t.partySources || [],
      waTextTemplates: t.waTextTemplates || []
    };
  }

  function buildPermissionsCloudPayload(src) {
    const t = src || {};
    const permsSrc = t.rolePermissions || {};
    return {
      roles: getCleanRolesForCloud(t.roles),
      rolePermissions: permsSrc,
      rolePermsUpdatedAt: String((t.settings && t.settings.rolePermsUpdatedAt) || t.rolePermsUpdatedAt || '')
    };
  }

  function hasLocalPendingRoleOrPermSync() {
    return !!(
      (db.settings && db.settings.rolePermsPendingSync) ||
      (db.roles || []).some(r => r && r._localPendingSync)
    );
  }

  function markRolesPendingSync(specificRoleKey) {
    db.settings = db.settings || {};
    db.settings.rolePermsUpdatedAt = new Date().toISOString();
    db.settings.rolePermsPendingSync = true;
    const roles = getRolesList();
    if (specificRoleKey) {
      const target = roles.find(r => r && r.key === specificRoleKey);
      if (target && !target.lockedAllTrue) target._localPendingSync = true;
    } else {
      roles.forEach(r => {
        if (r && !r.lockedAllTrue) r._localPendingSync = true;
      });
    }
  }

  function applyPublicStateSnapshot(d, includePricing, permsDocData, bannerDocsMap) {
    if (!d || typeof d !== 'object') return;
    const prevAdmins = Array.isArray(db.admins) ? db.admins : [];
    const prevRoles = Array.isArray(db.roles) ? db.roles : [];
    const prevSettings = Object.assign({}, db.settings || {});
    const localPendingRoleKeys = new Set(
      prevRoles.filter(r => r && r.key && r._localPendingSync).map(r => r.key)
    );
    const localUsedRoleKeys = new Set(
      prevAdmins.filter(a => a && a.role && a._localPendingSync).map(a => String(a.role))
    );
    const hasLocalPendingPerms = !!prevSettings.rolePermsPendingSync || localPendingRoleKeys.size > 0;
    const localPermsAt = String(prevSettings.rolePermsUpdatedAt || '');
    const statePermsAt = String((d.settings && d.settings.rolePermsUpdatedAt) || '');
    const docPermsAt = String((permsDocData && (permsDocData.rolePermsUpdatedAt || permsDocData.updatedAt)) || '');
    const usePermsDoc = !!(
      permsDocData &&
      typeof permsDocData === 'object' &&
      (permsDocData.rolePermissions || Array.isArray(permsDocData.roles)) &&
      (!statePermsAt || !docPermsAt || docPermsAt >= statePermsAt)
    );
    const cloudPermsAt = usePermsDoc ? (docPermsAt || statePermsAt) : statePermsAt;
    const cloudRolesSrc = usePermsDoc && Array.isArray(permsDocData.roles) && permsDocData.roles.length
      ? permsDocData.roles
      : d.roles;
    const cloudRolePermsSrc = usePermsDoc && permsDocData.rolePermissions && typeof permsDocData.rolePermissions === 'object'
      ? permsDocData.rolePermissions
      : d.rolePermissions;
    const keepLocalPermsOverCloud = hasLocalPendingPerms || (
      localPermsAt && (!cloudPermsAt || localPermsAt > cloudPermsAt)
    );

    if (d.settings) {
      db.settings = Object.assign({}, db.settings, d.settings);
    }
    db.settings = db.settings || {};

    // Restore banners safely: prefer split banner_* docs unless local unsaved banner edit is pending
    Object.entries(BANNER_SETTING_DOC_MAP).forEach(([field, docId]) => {
      if (prevSettings.bannersPendingSync) {
        if (prevSettings[field] !== undefined) db.settings[field] = prevSettings[field];
        return;
      }
      if (bannerDocsMap && Object.prototype.hasOwnProperty.call(bannerDocsMap, docId)) {
        const bDoc = bannerDocsMap[docId];
        db.settings[field] = (bDoc && typeof bDoc.dataUrl === 'string') ? bDoc.dataUrl : '';
      } else if (!(d.settings && typeof d.settings[field] === 'string' && d.settings[field]) && typeof prevSettings[field] === 'string' && prevSettings[field] && !d.settings.bannersMigratedV1) {
        db.settings[field] = prevSettings[field];
      }
    });
    if (prevSettings.bannersPendingSync) db.settings.bannersPendingSync = true;
    if (prevSettings.partySourcesPendingSync) db.settings.partySourcesPendingSync = true;
    if (keepLocalPermsOverCloud) {
      db.settings.rolePermsPendingSync = !!prevSettings.rolePermsPendingSync;
      if (localPermsAt) db.settings.rolePermsUpdatedAt = localPermsAt;
    } else {
      db.settings.rolePermsPendingSync = false;
      if (cloudPermsAt) db.settings.rolePermsUpdatedAt = cloudPermsAt;
    }

    if (d.registrationMaster && typeof d.registrationMaster === 'object') {
      db.registrationMaster = normalizeRegistrationMasterConfig(d.registrationMaster);
    }
    if (includePricing) {
      if (d.pricing) db.pricing = Object.assign({}, db.pricing, d.pricing);
      if (d.workshopPricing) db.workshopPricing = Object.assign({}, db.workshopPricing, d.workshopPricing);
      if (Array.isArray(d.items) && d.items.length) {
        db.items = d.items;
      }
      ensureItemsInitialized(db);
    } else if (Array.isArray(d.items) && d.items.length) {
      db.items = d.items;
      ensureItemsInitialized(db);
    }

    if (!keepLocalPermsOverCloud && Array.isArray(cloudRolesSrc) && cloudRolesSrc.length) {
      const mergedRoles = cloudRolesSrc.map(cr => {
        if (!cr || !cr.key) return null;
        const lr = prevRoles.find(x => x && x.key === cr.key);
        if (lr && lr._localPendingSync) return Object.assign({}, lr);
        return Object.assign({}, cr, { _localPendingSync: false });
      }).filter(Boolean);
      prevRoles.forEach(lr => {
        if (!lr || !lr.key) return;
        if (mergedRoles.some(mr => mr.key === lr.key)) return;
        if (lr._localPendingSync || localUsedRoleKeys.has(lr.key)) {
          mergedRoles.push(Object.assign({}, lr));
        }
      });
      db.roles = mergedRoles;
    }

    if (!keepLocalPermsOverCloud && cloudRolePermsSrc && typeof cloudRolePermsSrc === 'object') {
      if (!db.rolePermissions) db.rolePermissions = getDefaultRolePermissions();
      Object.keys(cloudRolePermsSrc).forEach(r => {
        if (r === 'Super Admin' || localPendingRoleKeys.has(r)) return;
        if (cloudRolePermsSrc[r] && typeof cloudRolePermsSrc[r] === 'object') {
          db.rolePermissions[r] = Object.assign({}, db.rolePermissions[r] || {}, cloudRolePermsSrc[r]);
        }
      });
    }
    if (Array.isArray(d.partySources) && !(db.settings && db.settings.partySourcesPendingSync)) {
      const uniqSrc = [];
      const seenSrc = new Set();
      d.partySources.forEach(s => {
        const val = normalizePartyDataSource(s);
        const low = val.toLowerCase();
        if (!val || seenSrc.has(low)) return;
        seenSrc.add(low);
        uniqSrc.push(val);
      });
      db.partySources = uniqSrc;
    }
    if (Array.isArray(d.waTextTemplates)) {
      db.waTextTemplates = mergeCloudDocsById(db.waTextTemplates || [], d.waTextTemplates).filter(x => x && !x.deleted);
    }
    if (Array.isArray(d.waMediaTemplates) && d.waMediaTemplates.length) {
      db.waMediaTemplates = mergeCloudDocsById(db.waMediaTemplates || [], d.waMediaTemplates).filter(x => x && !x.deleted);
    }
    ensureRolesInitialized(db);
  }

  function pullFromFirestore(showFeedback, fullSync) {
    if (!_cloudFs) return Promise.resolve(false);
    if (_cloudPullPromise) {
      if (fullSync) _cloudPullPendingFull = true;
      if (showFeedback) _cloudPullPendingFeedback = true;
      return _cloudPullPromise;
    }
    _cloudPullPromise = (async () => {
      try {
        _lastPullAt = Date.now();
        const isFbAdminPull = !!(_cloudAuth && _cloudAuth.currentUser);
        const isPrivilegedSess = !!(session && (isPrivilegedDeskRole(session.role) || session.role === 'Dealer'));
        const doFullCols = isFbAdminPull || !!fullSync || isPrivilegedSess;
        const lightPublicCols = ['categories', 'workshops'];
        const fullPublicCols = ['categories', 'workshops', 'registrations', 'members', 'helpRequests', 'tokenBookings', 'followups', 'waTemplates'];
        const adminCols = isFbAdminPull
          ? ['dealers', 'developers', 'partners', 'staff', 'expenseHeads', 'expenses', 'staffPayments', 'ledger', 'admins']
          : [];
        const colsToFetch = (doFullCols ? fullPublicCols : lightPublicCols).concat(adminCols);

        let cloudHadMatchingVerifiers = false;
        let quotaHit = false;
        _cloudLastColError = '';
        let pubStateRaw = null;
        let pubPermsRaw = null;
        const pubBannerMap = {};
        try {
          const pubSnap = await _cloudFs.collection('portal_public').get();
          pubSnap.forEach(doc => {
            if (doc.id === 'state') pubStateRaw = doc.data() || {};
            else if (doc.id === 'permissions') pubPermsRaw = doc.data() || {};
            else if (Object.values(BANNER_SETTING_DOC_MAP).includes(doc.id)) {
              const bd = doc.data() || {};
              pubBannerMap[doc.id] = bd;
              _lastBannerSigs[doc.id] = docSig({ dataUrl: typeof bd.dataUrl === 'string' ? bd.dataUrl : '' });
            }
          });
          if (!pubStateRaw) {
            const pubStateDoc = await _cloudFs.collection('portal_public').doc('state').get();
            if (pubStateDoc.exists) pubStateRaw = pubStateDoc.data() || {};
          }
          if (pubStateRaw) {
            cloudHadMatchingVerifiers = Array.isArray(pubStateRaw.settings && pubStateRaw.settings.adminAuthVerifiers);
            _lastPubStateSig = docSig(buildPublicStateCloudPayload(pubStateRaw));
            if (pubPermsRaw) {
              _lastPermsSig = docSig(buildPermissionsCloudPayload(pubPermsRaw));
            }
            _isApplyingCloudPull = true;
            try {
              applyPublicStateSnapshot(pubStateRaw, true, pubPermsRaw, pubBannerMap);
            } finally {
              _isApplyingCloudPull = false;
            }
          }
        } catch (stateErr) {
          if (isFirestoreQuotaErr(stateErr)) {
            quotaHit = true;
          } else {
            _cloudLastColError = 'state: ' + ((stateErr && (stateErr.code || stateErr.message)) || 'Read error');
          }
        }

        for (let i = 0; !quotaHit && i < colsToFetch.length; i++) {
          const col = colsToFetch[i];
          try {
            const snap = await _cloudFs.collection(col).get();
            const docs = [];
            const idSet = new Set();
            snap.forEach(doc => {
              idSet.add(doc.id);
              const rawData = doc.data() || {};
              docs.push(Object.assign({}, rawData, { id: rawData.id || doc.id }));
            });
            _cloudKnownIds[col] = idSet;
            recordCloudSigs(col, docs);
            if (col === 'registrations') _cloudLastRegCount = docs.length;
            if (docs.length) {
              _isApplyingCloudPull = true;
              try {
                if (col === 'waTemplates') {
                  applyWaTemplateDocsList(db, docs);
                } else {
                  db[col] = mergeCloudDocsById(db[col], docs);
                  if (col === 'members') deduplicateMembersList(db);
                }
              } finally {
                _isApplyingCloudPull = false;
              }
            }
          } catch (colErr) {
            if (isFirestoreQuotaErr(colErr)) {
              quotaHit = true;
              break;
            }
            const errCode = (colErr && (colErr.code || colErr.message)) || 'Read failed';
            if (!_cloudLastColError || col === 'registrations') {
              _cloudLastColError = `${col}: ${errCode}`;
            }
          }
        }
        applyHotelPunitCoordsFix(db.workshops);
        if (quotaHit) {
          _isApplyingCloudPull = false;
          _cloudQuotaExhausted = true;
          _cloudSyncState = 'quota';
          updateCloudSyncBadges('⚠️ Cloud कोटा पूर्ण (1:30 PM रीसेट / Blaze)', 'badge-amber');
          if (showFeedback) showToast('⚠️ Firebase फ्री दैनिक कोटा समाप्त हो गया है! कृपया दोपहर 1:30 PM IST के बाद सिंक करें (या Firebase Blaze ऑन करें)।', 6000);
          renderCurrentView();
          return false;
        }

        _cloudQuotaExhausted = false;
        _cloudInitialPullOk = true;
        if (doFullCols) _cloudFullPublicColsLoaded = true;
        if (!doFullCols && session && session.role === 'End User' && session.mobile) {
          await syncCloudRecordsForMobile(session.mobile);
        }

        let needPushPublicNow = false;
        if (isFbAdminPull) {
          db.settings = db.settings || {};
          const nextCounts = computeWsPublicCountsMap();
          const countsChanged = docSig(nextCounts) !== docSig(db.settings.wsPublicCounts || {});
          if (countsChanged) db.settings.wsPublicCounts = nextCounts;
          const hasPendingPerms = hasLocalPendingRoleOrPermSync();
          const hasPendingBanners = !!db.settings.bannersPendingSync;
          const hasPendingAdmins = (db.admins || []).some(a => a && a._localPendingSync);
          const hasPendingPartySrc = !!db.settings.partySourcesPendingSync;
          const needsPubPermsDoc = !pubPermsRaw || hasPendingPerms;
          const legacyStateHadBanners = !!(pubStateRaw && pubStateRaw.settings && (
            pubStateRaw.settings.dashboardBannerDataUrl ||
            pubStateRaw.settings.dashboardSideBannerDataUrl ||
            pubStateRaw.settings.dashboardEventBannerDataUrl
          ));
          if (
            countsChanged ||
            !cloudHadMatchingVerifiers ||
            !verifiersMatchAdmins(db.admins, db.settings.adminAuthVerifiers) ||
            hasPendingPerms ||
            hasPendingBanners ||
            hasPendingAdmins ||
            hasPendingPartySrc ||
            needsPubPermsDoc ||
            legacyStateHadBanners
          ) {
            needPushPublicNow = true;
          }
        }
        _isApplyingCloudPull = true;
        try {
          syncMembersFromRegistrations(db, true);
          (db.members || []).forEach(m => {
            if (m && m.dataSource) m.dataSource = normalizePartyDataSource(m.dataSource);
          });
          (db.registrations || []).forEach(r => {
            if (r && r.dataSource) r.dataSource = normalizePartyDataSource(r.dataSource);
          });
          persistLocalSnapshot(db);
        } finally {
          _isApplyingCloudPull = false;
        }
        if (needPushPublicNow) {
          await pushToFirestore(false, false);
        }
        await flushPendingCloudQueue();
        if (_cloudLastColError && /followups/i.test(_cloudLastColError)) {
          _cloudSyncState = 'perm_error';
          updateCloudSyncBadges('⚠️ Follow-up Cloud Sync Blocked (Rules)', 'badge-amber');
        } else {
          _cloudSyncState = isFbAdminPull ? 'synced' : 'public_synced';
          updateCloudSyncBadges(_cloudSyncState === 'synced' ? '☁️ Cloud Live (Admin)' : '☁️ Cloud Connected', 'badge-green');
        }
        const hasUnsyncedFollowups = _cloudFullPublicColsLoaded && _cloudKnownIds.followups &&
          (db.followups || []).some(f => f && f.id && !_cloudKnownIds.followups.has(String(f.id)));
        if (hasUnsyncedFollowups || _pendingCloudPushQueued) {
          _pendingCloudPushQueued = false;
          scheduleCloudPush();
        }
        applyThemeAndPermissions();
        const directTarget = getDirectLandingViewOrNull();
        if (directTarget && currentView !== directTarget && currentView !== 'login') {
          navigateTo(directTarget, true);
        } else if (VIEW_PERM_MAP[currentView] && !hasPermission(VIEW_PERM_MAP[currentView])) {
          navigateTo(getFirstAllowedView(), true);
        } else {
          renderCurrentView();
        }
        if (showFeedback) showToast(doFullCols ? '✔ क्लाउड से पूरा ताज़ा डेटा सिंक हो गया!' : '✔ लाइव वर्कशॉप व संख्या सिंक हो गई!');
        return true;
      } catch (e) {
        _isApplyingCloudPull = false;
        if (isFirestoreQuotaErr(e)) {
          _cloudQuotaExhausted = true;
          _cloudSyncState = 'quota';
          updateCloudSyncBadges('⚠️ Cloud कोटा पूर्ण (1:30 PM रीसेट / Blaze)', 'badge-amber');
          if (showFeedback) showToast('⚠️ Firebase फ्री दैनिक कोटा समाप्त है — 1:30 PM IST पर रीसेट होगा या Blaze प्लान सक्रिय करें।', 6000);
        } else {
          _cloudLastColError = (e && (e.code || e.message || String(e))) || 'Cloud sync failed';
          _cloudSyncState = 'error';
          updateCloudSyncBadges('⚠️ Cloud Read Error (Local Active)', 'badge-amber');
          if (showFeedback) showToast('❌ क्लाउड सिंक असफल: ' + _cloudLastColError, 5500);
        }
        renderCurrentView();
        return false;
      } finally {
        _cloudPullPromise = null;
        if (_cloudPullPendingFull) {
          const wantFb = _cloudPullPendingFeedback;
          _cloudPullPendingFull = false;
          _cloudPullPendingFeedback = false;
          if (!_cloudFullPublicColsLoaded && !_cloudQuotaExhausted) {
            pullFromFirestore(wantFb, true);
          }
        } else {
          _cloudPullPendingFeedback = false;
        }
      }
    })();
    return _cloudPullPromise;
  }

  async function pushToFirestore(showFeedback, forceAll) {
    if (!_cloudFs) return false;
    const isFbAdmin = !!(_cloudAuth && _cloudAuth.currentUser);
    try {
      const targetCols = isFbAdmin
        ? ['categories', 'workshops', 'registrations', 'members', 'helpRequests', 'tokenBookings', 'followups', 'waTemplates', 'dealers', 'developers', 'partners', 'staff', 'expenseHeads', 'expenses', 'staffPayments', 'ledger', 'admins']
        : ['registrations', 'members', 'helpRequests', 'tokenBookings', 'followups', 'waTemplates'];

      if (isFbAdmin) {
        db.settings = db.settings || {};
        db.settings.wsPublicCounts = computeWsPublicCountsMap();
        refreshLocalAdminVerifiers();
        const nowIso = new Date().toISOString();

        // 1. Upload individual banner docs FIRST so removing legacy state banner bloat never drops banners
        let allBannersOk = true;
        const bannerEntries = Object.entries(BANNER_SETTING_DOC_MAP);
        for (let b = 0; b < bannerEntries.length; b++) {
          const [field, docId] = bannerEntries[b];
          const val = typeof db.settings[field] === 'string' ? db.settings[field] : '';
          const bPayload = { dataUrl: val };
          const bSig = docSig(bPayload);
          const hasRemoteDoc = Object.prototype.hasOwnProperty.call(_lastBannerSigs, docId);
          if (forceAll || db.settings.bannersPendingSync || (!hasRemoteDoc && val) || (hasRemoteDoc && bSig !== _lastBannerSigs[docId])) {
            try {
              await _cloudFs.collection('portal_public').doc(docId).set({
                dataUrl: val,
                updatedAt: nowIso
              });
              _lastBannerSigs[docId] = bSig;
            } catch (bErr) {
              allBannersOk = false;
              if (isFirestoreQuotaErr(bErr)) throw bErr;
              _cloudLastColError = docId + ': ' + ((bErr && (bErr.code || bErr.message)) || 'Banner write failed');
            }
          }
        }
        if (allBannersOk) {
          db.settings.bannersPendingSync = false;
          db.settings.bannersMigratedV1 = true;
        }

        // 2. Upload dedicated lightweight permissions doc + lightweight state doc (~25 KB total)
        const permsObj = buildPermissionsCloudPayload(db);
        const permsSig = docSig(permsObj);
        const needPermsWrite = forceAll || !_cloudInitialPullOk || permsSig !== _lastPermsSig || hasLocalPendingRoleOrPermSync();
        if (needPermsWrite) {
          await _cloudFs.collection('portal_public').doc('permissions').set(
            Object.assign({}, permsObj, { updatedAt: nowIso })
          );
          _lastPermsSig = permsSig;
        }

        const prevPartyPending = !!db.settings.partySourcesPendingSync;
        const prevRolePermsPending = !!db.settings.rolePermsPendingSync;
        db.settings.partySourcesPendingSync = false;
        db.settings.rolePermsPendingSync = false;
        const pubObj = buildPublicStateCloudPayload(db);
        const pubSig = docSig(pubObj);
        const fvDelete = (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue && window.firebase.firestore.FieldValue.delete)
          ? window.firebase.firestore.FieldValue.delete()
          : null;
        if (forceAll || !_cloudInitialPullOk || pubSig !== _lastPubStateSig || prevPartyPending || prevRolePermsPending) {
          const stateToWrite = Object.assign({}, pubObj, { updatedAt: nowIso });
          if (fvDelete) {
            stateToWrite.settings = Object.assign({}, stateToWrite.settings);
            if (allBannersOk) {
              Object.keys(BANNER_SETTING_DOC_MAP).forEach(k => { stateToWrite.settings[k] = fvDelete; });
            }
            stateToWrite.waMediaTemplates = fvDelete;
          }
          try {
            await _cloudFs.collection('portal_public').doc('state').set(stateToWrite, { merge: true });
          } catch (stateWriteErr) {
            // Restore pending flags if cloud write failed so local changes are NEVER overwritten on next pull
            db.settings.partySourcesPendingSync = prevPartyPending;
            db.settings.rolePermsPendingSync = prevRolePermsPending;
            throw stateWriteErr;
          }
          _lastPubStateSig = pubSig;
        }

        // Clear _localPendingSync ONLY after Firestore writes actually succeeded
        db.roles = (db.roles || []).map(r => (r && r._localPendingSync ? Object.assign({}, r, { _localPendingSync: false }) : r));
        db.admins = (db.admins || []).map(a => (a && a._localPendingSync ? Object.assign({}, a, { _localPendingSync: false }) : a));
        persistLocalSnapshot(db);
      }

      let syncedRegsCnt = 0;
      let totalWritten = 0;
      let quotaHit = false;
      let writePermErr = '';
      for (let c = 0; c < targetCols.length; c++) {
        if (quotaHit) break;
        const col = targetCols[c];
        const items = col === 'waTemplates'
          ? buildWaTemplateDocsList(db)
          : (Array.isArray(db[col]) ? db[col] : []);
        const curIds = new Set(items.filter(x => x && x.id).map(x => String(x.id)));

        // Propagate deletions to Firestore when signed in as Admin
        if (isFbAdmin && _cloudKnownIds[col] && _cloudKnownIds[col].size) {
          const toDel = Array.from(_cloudKnownIds[col]).filter(oldId => !curIds.has(oldId));
          for (let dIdx = 0; dIdx < toDel.length; dIdx += 350) {
            const delBatch = _cloudFs.batch();
            toDel.slice(dIdx, dIdx + 350).forEach(did => {
              delBatch.delete(_cloudFs.collection(col).doc(String(did)));
            });
            try {
              await delBatch.commit();
              toDel.slice(dIdx, dIdx + 350).forEach(did => {
                _cloudKnownIds[col].delete(did);
                if (_cloudLastSig[col]) delete _cloudLastSig[col][did];
              });
            } catch (delErr) {
              if (isFirestoreQuotaErr(delErr)) { quotaHit = true; break; }
            }
          }
        }
        if (quotaHit) break;

        if (!_cloudKnownIds[col]) _cloudKnownIds[col] = new Set();
        if (!_cloudLastSig[col]) _cloudLastSig[col] = {};

        // Differential write: push ONLY new/modified docs (in Light Mode, never re-push unqueried historical rows)
        const dirtyItems = items.filter(item => {
          if (!item || !item.id) return false;
          const sid = String(item.id);
          if (forceAll) return true;
          if (!_cloudInitialPullOk || (!isFbAdmin && !_cloudFullPublicColsLoaded && !_cloudKnownIds[col].has(sid))) {
            const touchTs = String(item.updatedAt || item.checkinAt || item.createdAt || '');
            return touchTs >= _sessionBootIso;
          }
          if (!_cloudKnownIds[col].has(sid)) return true;
          return _cloudLastSig[col][sid] !== docSig(item);
        });

        let permBlockedCol = false;
        for (let i = 0; !quotaHit && !permBlockedCol && i < dirtyItems.length; i += 350) {
          if (quotaHit) {
            addPendingCloudIds(col, dirtyItems.slice(i));
            break;
          }
          const batch = _cloudFs.batch();
          const slice = dirtyItems.slice(i, i + 350);
          let batchCount = 0;
          slice.forEach(item => {
            const sid = String(item.id);
            const ref = _cloudFs.collection(col).doc(sid);
            if (!isFbAdmin && (col === 'registrations' || col === 'members') && _cloudKnownIds[col].has(sid)) {
              batch.update(ref, col === 'members' ? pickPublicMemUpdateFields(item) : pickPublicRegUpdateFields(item));
            } else {
              batch.set(ref, JSON.parse(JSON.stringify(item)), { merge: true });
            }
            batchCount++;
          });
          if (!batchCount) continue;
          try {
            await batch.commit();
            slice.forEach(item => {
              const sid = String(item.id);
              _cloudKnownIds[col].add(sid);
              _cloudLastSig[col][sid] = docSig(item);
              clearPendingCloudId(col, sid);
            });
            totalWritten += batchCount;
            if (col === 'registrations') syncedRegsCnt += batchCount;
          } catch (batchErr) {
            if (isFirestoreQuotaErr(batchErr)) {
              quotaHit = true;
              addPendingCloudIds(col, slice);
              break;
            }
            for (let j = 0; j < slice.length; j++) {
              const it = slice[j];
              try {
                const sid = String(it.id);
                const ref = _cloudFs.collection(col).doc(sid);
                if (!isFbAdmin && (col === 'registrations' || col === 'members') && _cloudKnownIds[col].has(sid)) {
                  await ref.update(col === 'members' ? pickPublicMemUpdateFields(it) : pickPublicRegUpdateFields(it));
                } else {
                  await ref.set(JSON.parse(JSON.stringify(it)), { merge: true });
                }
                _cloudKnownIds[col].add(sid);
                _cloudLastSig[col][sid] = docSig(it);
                clearPendingCloudId(col, sid);
                totalWritten++;
                if (col === 'registrations') syncedRegsCnt++;
              } catch (singleErr) {
                if (isFirestoreQuotaErr(singleErr)) {
                  quotaHit = true;
                  addPendingCloudIds(col, slice.slice(j));
                  break;
                }
                const errCodeStr = String((singleErr && (singleErr.code || singleErr.message)) || '');
                const isPermErr = /permission/i.test(errCodeStr);
                addPendingCloudIds(col, isPermErr ? slice.slice(j) : [it]);
                if (!writePermErr && (col === 'followups' || isPermErr)) {
                  writePermErr = col + ': ' + (errCodeStr || 'Write blocked');
                }
                console.warn('Cloud skip doc', col, it.id, singleErr && singleErr.message);
                if (isPermErr) {
                  permBlockedCol = true;
                  break;
                }
              }
            }
          }
        }
      }
      if (quotaHit) {
        _cloudQuotaExhausted = true;
        _cloudSyncState = 'quota';
        updateCloudSyncBadges('⚠️ Cloud कोटा पूर्ण (1:30 PM रीसेट / Blaze)', 'badge-amber');
        if (showFeedback) {
          showToast('⚠️ Firebase फ्री कोटा समाप्त होने से क्लाउड पर सेव नहीं हो पाया! 1:30 PM IST के बाद पुनः सिंक करें।', 6000);
        }
        return false;
      }
      if (writePermErr) {
        _cloudLastColError = writePermErr;
        _cloudSyncState = 'perm_error';
        updateCloudSyncBadges('⚠️ Cloud Write Blocked (Rules/Auth)', 'badge-amber');
        if (showFeedback) {
          showToast('⚠️ डेटा लोकल में सेव है, पर Cloud Rules से ब्लॉक है: ' + writePermErr, 6000);
        }
        return false;
      }
      _cloudQuotaExhausted = false;
      _cloudSyncState = isFbAdmin ? 'synced' : 'public_synced';
      updateCloudSyncBadges(isFbAdmin ? '☁️ Cloud Live (Admin)' : '☁️ Cloud Synced', 'badge-green');
      syncPermCloudStatusBanner();
      if (showFeedback) {
        showToast(
          totalWritten > 0 || isFbAdmin
            ? `✔ क्लाउड सिंक सफल! (${totalWritten} रिकॉर्ड अपलोड; कुल ${(db.registrations || []).length} रजिस्ट्रेशन)`
            : `✔ क्लाउड पहले से अप-टू-डेट है (${(db.registrations || []).length} रजिस्ट्रेशन सिंक)`
        );
      }
      return true;
    } catch (e) {
      if (isFirestoreQuotaErr(e)) {
        _cloudQuotaExhausted = true;
        _cloudSyncState = 'quota';
        updateCloudSyncBadges('⚠️ Cloud कोटा पूर्ण (1:30 PM रीसेट / Blaze)', 'badge-amber');
      } else {
        _cloudLastColError = (e && (e.code || e.message || String(e))) || 'Cloud write failed';
        updateCloudSyncBadges(/permission/i.test(_cloudLastColError) ? '⚠️ Cloud Auth आवश्यक (Local Safe)' : '⚠️ Cloud Write Error (Local Safe)', 'badge-amber');
      }
      syncPermCloudStatusBanner();
      return false;
    }
  }

  function scheduleCloudPush() {
    if (!_cloudFs) return;
    if (_isApplyingCloudPull) {
      _pendingCloudPushQueued = true;
      return;
    }
    clearTimeout(_cloudPushTimer);
    _cloudPushTimer = setTimeout(() => {
      pushToFirestore(false);
    }, 500);
  }

  async function initFirebaseCloudSync() {
    if (!/^https?:$/i.test(window.location.protocol)) {
      updateCloudSyncBadges('💾 लोकल मोड (Offline/File)', 'badge-blue');
      return;
    }
    const splashTimer = setTimeout(() => {
      if (!_bootHadSavedStorage && !_cloudInitialPullOk) {
        _bootInitialPullTimedOut = true;
        syncDashCarouselVisibility();
      }
    }, 3500);
    try {
      updateCloudSyncBadges('⏳ Cloud जुड़ रहा है...', 'badge-blue');
      await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');
      await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
      if (!window.firebase) {
        clearTimeout(splashTimer);
        _bootInitialPullTimedOut = true;
        syncDashCarouselVisibility();
        return;
      }
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(FIREBASE_WEB_CONFIG);
      }
      _cloudFs = window.firebase.firestore();
      _cloudAuth = window.firebase.auth();
      _cloudAuth.onAuthStateChanged(user => {
        const stEl = $('fbAdminAuthStatus');
        if (stEl) {
          stEl.textContent = user ? '✅ Firebase Auth लॉगिन सक्रिय: ' + (user.email || 'Admin') : 'ℹ️ पब्लिक रीड/रजिस्ट्रेशन सक्रिय · एडमिन फुल राइट के लिए Firebase Email/Password से लॉगिन करें।';
        }
        syncPermCloudStatusBanner();
        pullFromFirestore(false);
      });
    } catch (e) {
      clearTimeout(splashTimer);
      _bootInitialPullTimedOut = true;
      syncDashCarouselVisibility();
      updateCloudSyncBadges('💾 लोकल मोड (Cloud Offline)', 'badge-amber');
    }
  }

  /** Recover followups from dedicated tiny local backup key if main DB missed any entry. */
  function recoverFollowupsFromTinyBackup(targetDb) {
    if (!targetDb || typeof targetDb !== 'object') return;
    try {
      const raw = localStorage.getItem(FOLLOWUPS_BACKUP_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr) || !arr.length) return;
      targetDb.followups = mergeCloudDocsById(targetDb.followups || [], arr);
    } catch (e) { }
  }

  /** Persist full DB and compact followups backup to localStorage, alerting on quota errors. */
  function persistLocalSnapshot(obj) {
    const src = obj || db;
    let mainSaved = true;
    try {
      localStorage.setItem(FOLLOWUPS_BACKUP_KEY, JSON.stringify(Array.isArray(src.followups) ? src.followups : []));
    } catch (e) { }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(src));
    } catch (e) {
      mainSaved = false;
      if (!_localStorageQuotaWarned) {
        _localStorageQuotaWarned = true;
        try {
          if (typeof showToast === 'function') {
            showToast('⚠️ ब्राउज़र लोकल स्टोरेज सीमा भर गई है! Follow-ups अलग बैकअप में सुरक्षित हैं, कृपया JSON बैकअप डाउनलोड करें।', 7000);
          }
        } catch (err2) { }
      }
    }
    return mainSaved;
  }

  function saveDB(target) {
    persistLocalSnapshot(target || db);
    if (!target) scheduleCloudPush();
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

  /** Generate a collision-free Follow-up ID so multiple staff PCs never overwrite each other in Cloud. */
  function makeUniqueFollowupId() {
    const staffTag = String((session && (session.userId || session.id || 'STF')) || 'STF')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 6)
      .toUpperCase() || 'STF';
    return 'FU-' + Date.now().toString(36).toUpperCase() + '-' + staffTag + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
  }

  function nextId(prefix, arr) {
    let maxN = 100;
    (arr || []).forEach(item => {
      const m = String(item.id || '').match(/(\d+)$/);
      if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
    });
    return prefix + '-' + (maxN + 1);
  }

  let _confirmCallback = null;
  function askConfirm(message, onConfirm) {
    const modal = $('confirmActionModal');
    const msgEl = $('confirmActionMessage');
    if (!modal || !msgEl) {
      if (window.confirm(message)) onConfirm();
      return;
    }
    _confirmCallback = onConfirm;
    msgEl.textContent = message;
    modal.classList.remove('hidden');
  }

  function flashScreen(kind) {
    const cls = kind === 'delete' ? 'action-flash-delete' : 'action-flash-success';
    document.body.classList.remove('action-flash-success', 'action-flash-delete');
    void document.body.offsetWidth;
    document.body.classList.add(cls);
    clearTimeout(document.body._flashTimer);
    document.body._flashTimer = setTimeout(() => {
      document.body.classList.remove('action-flash-success', 'action-flash-delete');
    }, 2400);
  }

  function getCategoryLabelPair(mode) {
    const cats = db.categories || [];
    const match = cats.find(c => c.mode === mode && c.enabled !== false) || cats.find(c => c.mode === mode);
    if (match) {
      return {
        name: match.name || (mode === 'Online' ? 'मास्टर क्लास' : 'आगामी वर्कशॉप'),
        typeLabel: match.typeLabel || (mode === 'Online' ? 'ऑनलाइन' : 'ऑफलाइन हॉल प्रोग्राम')
      };
    }
    return {
      name: mode === 'Online' ? 'मास्टर क्लास' : 'आगामी वर्कशॉप',
      typeLabel: mode === 'Online' ? 'ऑनलाइन' : 'ऑफलाइन हॉल प्रोग्राम'
    };
  }

  function modeHindi(modeOrWs) {
    if (modeOrWs && typeof modeOrWs === 'object') {
      const cat = getWorkshopCategory(modeOrWs);
      if (cat) return cat.name + (cat.typeLabel ? ' (' + cat.typeLabel + ')' : '');
      const pair = getCategoryLabelPair(modeOrWs.mode);
      return pair.name + ' (' + pair.typeLabel + ')';
    }
    const pair = getCategoryLabelPair(modeOrWs);
    return pair.name + ' (' + pair.typeLabel + ')';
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

  function inferModeFromLabel(text, fallback) {
    const t = String(text || '').toLowerCase();
    if (/ऑफलाइन|हॉल|offline|hall|venue|सेमिनार|seminar/.test(t)) return 'Offline';
    if (/ऑनलाइन|online|zoom|meet|live class|वेबिनार/.test(t)) return 'Online';
    if (/वर्कशॉप|work\s*shop/.test(t)) return 'Offline';
    if (/मास्टर क्लास|master\s*class/.test(t)) return 'Online';
    return fallback || 'Online';
  }

  function getTodayIsoLocal() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDaysIso(baseIso, days) {
    const parts = String(baseIso || getTodayIsoLocal()).split('-').map(Number);
    const d = new Date(parts[0] || new Date().getFullYear(), (parts[1] || 1) - 1, parts[2] || 1);
    d.setDate(d.getDate() + (Number(days) || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function ordinalInstLabel(num) {
    if (num === 1) return '1st';
    if (num === 2) return '2nd';
    if (num === 3) return '3rd';
    return num + 'th';
  }

  function computeInstallmentSchedule(totalRate, firstPay, allowInst, count, durationDays, startIso) {
    const total = Math.max(0, Math.round(Number(totalRate) || 0));
    const upfront = Math.min(total, Math.max(0, Math.round(Number(firstPay) || 0)));
    const balance = Math.max(0, total - upfront);
    const n = Math.max(1, Math.min(12, Math.round(Number(count) || 2)));
    const dur = Math.max(1, Math.min(365, Math.round(Number(durationDays) || 30)));
    const baseDate = startIso || getTodayIsoLocal();
    const schedule = [];
    if (allowInst && balance > 0) {
      const perInst = Math.floor(balance / n);
      let rem = balance;
      for (let i = 1; i <= n; i++) {
        const amt = i === n ? rem : perInst;
        rem -= amt;
        schedule.push({
          instNo: i + 1,
          label: ordinalInstLabel(i + 1),
          daysOffset: dur * i,
          dueDate: addDaysIso(baseDate, dur * i),
          amount: amt,
          paid: false,
          paidDate: '',
          payMode: '',
          utr: ''
        });
      }
    }
    return { total, upfront, balance, allowInst: !!allowInst, count: n, durationDays: dur, schedule };
  }

  function isWorkshopDayOfferValid(reg) {
    if (!reg || reg.status !== 'Attended') return { valid: false, reason: 'not_attended' };
    const ws = getWorkshopById(reg.workshopId);
    const wsDate = (ws && ws.date) || reg.date || '';
    const today = getTodayIsoLocal();
    if (!wsDate || today !== wsDate) {
      return { valid: false, reason: 'expired_or_wrong_day', wsDate, today };
    }
    return { valid: true, reason: 'ok', wsDate, today };
  }

  function getWorkshopStatusMeta(w) {
    if (!w) return { code: 'Open', label: 'बुकिंग चालू', badgeCls: 'badge-green', isOpen: false, autoExpired: false };
    const raw = String(w.status || 'Open');
    const today = getTodayIsoLocal();
    const datePassed = !!(w.date && String(w.date) < today);
    if (raw === 'Expired' || (datePassed && (raw === 'Active' || raw === 'Open' || raw === 'Full' || raw === 'Completed'))) {
      return {
        code: 'Expired',
        label: 'समाप्त (तिथि समाप्त)',
        badgeCls: 'badge-red',
        isOpen: false,
        autoExpired: raw !== 'Expired' && datePassed
      };
    }
    if (raw === 'Completed') {
      return { code: 'Completed', label: 'पूर्ण', badgeCls: 'badge-blue', isOpen: false, autoExpired: false };
    }
    if (raw === 'Full') {
      return { code: 'Full', label: 'सीट फुल', badgeCls: 'badge-amber', isOpen: false, autoExpired: false };
    }
    return { code: 'Open', label: 'बुकिंग चालू', badgeCls: 'badge-green', isOpen: true, autoExpired: false };
  }

  function isWsOpen(w) {
    return getWorkshopStatusMeta(w).isOpen;
  }

  function isWsUpcoming(w) {
    if (!isWsOpen(w)) return false;
    if (!w.date) return true;
    return String(w.date) >= getTodayIsoLocal();
  }

  function isWsFutureOrToday(w) {
    const st = getWorkshopStatusMeta(w);
    if (st.code === 'Expired' || st.code === 'Completed') return false;
    if (!w || !w.date) return true;
    return String(w.date) >= getTodayIsoLocal();
  }

  function getWorkshopCategory(ws) {
    const cats = db.categories || [];
    if (ws && ws.categoryId) {
      const exact = cats.find(c => c.id === ws.categoryId);
      if (exact) return exact;
    }
    if (ws && ws.mode) {
      const byMode = cats.find(c => c.mode === ws.mode);
      if (byMode) return byMode;
    }
    return cats.find(c => c.enabled !== false) || cats[0] || null;
  }

  function isCategoryOffline(catOrWs) {
    if (!catOrWs) return false;
    const cat = catOrWs.typeLabel !== undefined ? catOrWs : getWorkshopCategory(catOrWs);
    const label = (cat ? (cat.typeLabel || cat.name) : '') || catOrWs.mode || '';
    return inferModeFromLabel(label, cat ? cat.mode : catOrWs.mode) === 'Offline';
  }

  function isModeEnabled(mode) {
    const cats = (db.categories || []).filter(c => c.mode === mode);
    return cats.some(c => c.enabled !== false);
  }

  function isWorkshopAllowedByCategory(ws) {
    const cat = getWorkshopCategory(ws);
    if (!cat) return false;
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

  function normalizeItemPricing(raw) {
    return Object.assign(
      {
        mrp: 10000,
        mrpEnabled: true,
        offer1Enabled: true,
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
        offer4Title: 'केवल वर्कशॉप और मास्टर क्लास के दिन बुक करने पर अतिरिक्त छूट + 1 साल की फ्री एआई अपडेट',
        offer5Enabled: false,
        offer5Title: '',
        offer5Type: 'none',
        offer5Value: 0,
        offerNote: '',
        allowInstallment: true,
        installmentCount: 2,
        installmentDurationDays: 30
      },
      raw || {}
    );
  }

  function normalizeItemRecord(it, idx, fallbackPricing, fallbackWsPricing) {
    const id = String((it && it.id) || ('ITM-' + (idx + 1))).trim();
    return {
      id,
      name: String((it && it.name) || 'AI POWER ALBUM (मुख्य सॉफ्टवेयर)').trim(),
      code: String((it && it.code) || (idx === 0 ? 'SD-AI-MAIN' : id)).trim(),
      enabled: it && it.enabled !== undefined ? !!it.enabled : true,
      pricing: normalizeItemPricing((it && it.pricing) || (idx === 0 ? fallbackPricing : null)),
      workshopPricing: Object.assign({}, (it && it.workshopPricing) || (idx === 0 ? fallbackWsPricing : {}) || {}),
      dealerCommonPrice: it && it.dealerCommonPrice !== undefined ? (Number(it.dealerCommonPrice) || 0) : 5000,
      dealerCustomPrices: Object.assign({}, (it && it.dealerCustomPrices) || {})
    };
  }

  function ensureItemsInitialized(targetDb) {
    const t = targetDb || db;
    if (!t) return [];
    t.pricing = normalizeItemPricing(t.pricing);
    t.workshopPricing = (t.workshopPricing && typeof t.workshopPricing === 'object') ? t.workshopPricing : {};
    if (!Array.isArray(t.items) || !t.items.length) {
      t.items = [normalizeItemRecord({ id: 'ITM-1', name: 'AI POWER ALBUM (मुख्य सॉफ्टवेयर)', code: 'SD-AI-MAIN' }, 0, t.pricing, t.workshopPricing)];
    } else {
      t.items = t.items.filter(Boolean).map((it, idx) => normalizeItemRecord(it, idx, t.pricing, t.workshopPricing));
    }
    return t.items;
  }

  function getItemsList() {
    return ensureItemsInitialized(db);
  }

  function getActiveItemsList() {
    const all = getItemsList();
    const act = all.filter(it => it.enabled !== false);
    return act.length ? act : all;
  }

  function getItemById(itemId) {
    const all = getItemsList();
    if (itemId) {
      const found = all.find(it => it.id === itemId);
      if (found) return found;
    }
    return all[0];
  }

  function getEffectiveDealerPrice(itemId, dealerId) {
    const item = getItemById(itemId);
    const customMap = (item && item.dealerCustomPrices) || {};
    if (dealerId && customMap[dealerId] && customMap[dealerId].price !== undefined && customMap[dealerId].price !== '') {
      return {
        price: Math.max(0, Number(customMap[dealerId].price) || 0),
        isCustom: true,
        note: String(customMap[dealerId].note || 'पर्टिकुलर डीलर रेट').trim()
      };
    }
    return {
      price: Math.max(0, Number(item && item.dealerCommonPrice) || 0),
      isCustom: false,
      note: 'कॉमन डीलर प्राइस'
    };
  }

  function getPricingSourceForWs(wsId, itemId) {
    const item = getItemById(itemId);
    if (item) {
      if (wsId && wsId !== 'global' && item.workshopPricing && item.workshopPricing[wsId]) {
        return item.workshopPricing[wsId];
      }
      if (item.pricing) return item.pricing;
    }
    if (wsId && wsId !== 'global' && db.workshopPricing && db.workshopPricing[wsId]) {
      return db.workshopPricing[wsId];
    }
    return db.pricing;
  }

  function getPricingCalc(pricingOverride, options) {
    const p = Object.assign({}, db.pricing || {}, pricingOverride || {});
    const opts = options || {};
    const applyOffer1 = opts.applyOffer1 !== undefined ? !!opts.applyOffer1 : !!p.offerEnabled;
    const bonusChoice = opts.bonusChoice || 'none';

    const mrp = Number(p.mrp) || 0;
    const mrpEnabled = p.mrpEnabled !== undefined ? !!p.mrpEnabled : true;
    const offer1Enabled = p.offer1Enabled !== undefined ? !!p.offer1Enabled : true;
    const discountName = (p.discountName || 'सामान्य डिस्काउंट').trim();
    const discountBadge = (p.discountBadge !== undefined ? p.discountBadge : '').trim();
    const discPct = Number(p.discountPct) || 0;
    const discAmt = offer1Enabled ? Math.round((mrp * discPct) / 100) : 0;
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
      mrpEnabled,
      offer1Enabled,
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
    const calc = getPricingCalc(reg ? getPricingSourceForWs(reg.workshopId) : null);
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
      note = `पात्रता जांच: हॉल एंट्री रैंक #${entryRank} (शुरुआती ${calc.offerEarlyCount} में) — ऑफर 3 पात्र।`;
    } else if (firstBookEligible) {
      note = `पात्रता जांच: वर्कशॉप सॉफ्टवेयर बुकिंग #${bookingRank} (शुरुआती ${calc.offerFirstBookCount} में) — ऑफर 4 पात्र।`;
    }

    return { entryRank, bookingRank, earlyEligible, firstBookEligible, bothEligible, recommendedBonus, note };
  }

  function getBookedCount(wsId) {
    const localCnt = db.registrations.filter(r => r.workshopId === wsId).length;
    if (!_cloudFullPublicColsLoaded) {
      const cloudHint = Number(db.settings && db.settings.wsPublicCounts && db.settings.wsPublicCounts[wsId]) || 0;
      return Math.max(localCnt, cloudHint);
    }
    return localCnt;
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
     PERMISSIONS, DYNAMIC ROLES & SESSION THEME
     ========================================================================== */
  function getDefaultRolesList() {
    return [
      { key: 'Public', label: 'पब्लिक मोड (Public)', loginScope: 'guest', isCore: true, isGuest: true, lockedAllTrue: false },
      { key: 'End User', label: 'यूज़र (End User)', loginScope: 'user', isCore: true, isGuest: false, lockedAllTrue: false },
      { key: 'Promoter', label: 'प्रमोटर (Promoter)', loginScope: 'user', isCore: true, isGuest: false, lockedAllTrue: false },
      { key: 'Staff', label: 'स्टाफ (Staff)', loginScope: 'user', isCore: false, isGuest: false, lockedAllTrue: false },
      { key: 'Workshop Admin', label: 'वर्कशॉप एडमिन', loginScope: 'user', isCore: false, isGuest: false, lockedAllTrue: false },
      { key: 'Admin', label: 'एडमिन (Admin)', loginScope: 'admin', isCore: true, isGuest: false, lockedAllTrue: false },
      { key: 'Super Admin', label: 'सुपर एडमिन (Super Admin)', loginScope: 'admin', isCore: true, isGuest: false, lockedAllTrue: true }
    ];
  }

  function createDefaultRolePermMap(loginScope) {
    const def = getDefaultRolePermissions();
    if (loginScope === 'admin') return Object.assign({}, def.Admin);
    const out = {};
    PERMISSION_ROWS.forEach(r => {
      out[r.key] = !!(def.Public && def.Public[r.key]);
    });
    return out;
  }

  function ensureRolesInitialized(targetDb) {
    const t = targetDb || db;
    if (!t) return getDefaultRolesList();
    const defList = getDefaultRolesList();
    const defPerms = getDefaultRolePermissions();
    const curPerms = (t.rolePermissions && typeof t.rolePermissions === 'object') ? t.rolePermissions : {};

    const isRemovedDealerRole = k => /^(dealer|डीलर(\s*\(dealer\))?)$/i.test(String(k || '').trim());
    let list = Array.isArray(t.roles) && t.roles.length
      ? t.roles.filter(r => r && r.key && !isRemovedDealerRole(r.key))
      : [];
    if (!list.length) {
      list = defList.map(r => Object.assign({}, r));
    } else {
      list = list.map(r => {
        const key = String(r.key).trim();
        const defMatch = defList.find(d => d.key === key);
        return {
          key,
          label: String(r.label || (defMatch && defMatch.label) || key).trim(),
          loginScope: r.loginScope || (defMatch && defMatch.loginScope) || 'user',
          isCore: defMatch ? !!defMatch.isCore : !!r.isCore,
          isGuest: defMatch ? !!defMatch.isGuest : !!r.isGuest,
          lockedAllTrue: defMatch ? !!defMatch.lockedAllTrue : !!r.lockedAllTrue,
          _localPendingSync: !!r._localPendingSync
        };
      });
      defList.forEach(d => {
        if (d.isCore && !list.some(r => r.key === d.key)) {
          list.push(Object.assign({}, d));
        }
      });
    }

    Object.keys(curPerms).forEach(k => {
      if (k && !isRemovedDealerRole(k) && !list.some(r => r.key === k)) {
        list.push({
          key: k,
          label: k,
          loginScope: k === 'Admin' || k === 'Super Admin' ? 'admin' : 'user',
          isCore: false,
          isGuest: false,
          lockedAllTrue: k === 'Super Admin'
        });
      }
    });

    const nextPerms = {};
    list.forEach(r => {
      if (r.lockedAllTrue) {
        nextPerms[r.key] = Object.assign({}, defPerms['Super Admin']);
      } else {
        const base = defPerms[r.key] || createDefaultRolePermMap(r.loginScope);
        nextPerms[r.key] = Object.assign({}, base, curPerms[r.key] || {});
      }
    });
    t.roles = list;
    t.rolePermissions = nextPerms;
    return list;
  }

  function getRolesList() {
    return ensureRolesInitialized(db);
  }

  function getRoleDef(rawRole) {
    const list = getRolesList();
    const s = String(rawRole || '').trim();
    const low = s.toLowerCase();
    if (!low) return list.find(r => r.key === 'Admin') || list[0];
    const byKey = list.find(r => r.key.toLowerCase() === low);
    if (byKey) return byKey;
    const byLabel = list.find(r => r.label.toLowerCase() === low);
    if (byLabel) return byLabel;
    let aliasKey = '';
    if (low.includes('super') || low.includes('सुपर')) aliasKey = 'Super Admin';
    else if (low.includes('workshop') || low.includes('वर्कशॉप')) aliasKey = 'Workshop Admin';
    else if (low.includes('promoter') || low.includes('प्रमोटर')) aliasKey = 'Promoter';
    else if (low.includes('staff') || low.includes('स्टाफ')) aliasKey = 'Staff';
    else if (low === 'end user' || low === 'user' || low.includes('एंड यूज़र') || low === 'यूज़र') aliasKey = 'End User';
    else if (low === 'public' || low === 'guest' || low.includes('पब्लिक')) aliasKey = 'Public';
    else if (low === 'admin' || low === 'एडमिन' || low.includes('admin')) aliasKey = 'Admin';
    if (aliasKey) {
      return list.find(r => r.key === aliasKey) || list.find(r => r.key === 'Admin') || list[0];
    }
    return {
      key: s,
      label: s,
      loginScope: 'user',
      isCore: false,
      isGuest: false,
      lockedAllTrue: false
    };
  }

  function resolvePermissionRoleFromUserRole(rawRole) {
    return getRoleDef(rawRole).key;
  }

  function isAdminOrSuper(role) {
    const def = getRoleDef(role);
    return !!(def && def.loginScope === 'admin');
  }

  function usesAdminSidebarLayout(role) {
    const def = getRoleDef(role);
    const k = def ? def.key : '';
    return k === 'Admin' || k === 'Super Admin' || !!(def && def.lockedAllTrue);
  }

  /** True only for Dealer Master partner logins, not User Master accounts whose role key happens to be 'Dealer'. */
  function isDealerPartnerSession() {
    return !!(session && session.role === 'Dealer' && session.authSource !== 'user_master');
  }

  function isTopNavPublicLayoutSession() {
    if (!session) return true;
    if (session.role === 'End User') return true;
    if (isDealerPartnerSession()) return false;
    return !usesAdminSidebarLayout(session.role);
  }

  function isDeveloperRoleSession() {
    if (!session) return false;
    const def = getRoleDef(session.role);
    const text = [
      session.role || '',
      session.adminRoleLabel || '',
      (def && def.key) || '',
      (def && def.label) || ''
    ].join(' ').toLowerCase();
    return /dev[e]?l[o]?p|डेवलपर|डवलपर/i.test(text);
  }

  function shouldFlattenTopNavGroups() {
    return !session || isDeveloperRoleSession();
  }

  function formatUserMasterRoleLabel(rawRole) {
    return getRoleDef(rawRole).label;
  }

  function isPrivilegedDeskRole(role) {
    const key = resolvePermissionRoleFromUserRole(role);
    return key !== 'Public' && key !== 'End User';
  }

  function canViewLiveWorkshopStats() {
    return !!(session && (usesAdminSidebarLayout(session.role) || isAdminOrSuper(session.role) || hasPermission('view_r_workshop')));
  }

  function hasRoleModeFlag(flagKey) {
    if (session && usesAdminSidebarLayout(session.role)) return false;
    const activeRole = session ? session.role : 'Public';
    const def = getRoleDef(activeRole);
    if (def && def.lockedAllTrue) return false;
    const roleKey = def ? def.key : activeRole;
    return !!(db.rolePermissions && db.rolePermissions[roleKey] && db.rolePermissions[roleKey][flagKey]);
  }

  function isDirectAttOnlyModeActive() {
    return hasRoleModeFlag('public_direct_att_only');
  }

  function isDirectRegOnlyModeActive() {
    if (isDirectAttOnlyModeActive()) return false;
    return hasRoleModeFlag('public_direct_reg_only');
  }

  function getDirectLandingViewOrNull() {
    if (isDirectAttOnlyModeActive()) return 'attendance';
    if (isDirectRegOnlyModeActive()) return 'registration';
    return null;
  }

  function getHomeViewForCurrentSession() {
    const directView = getDirectLandingViewOrNull();
    if (directView) return directView;
    return hasPermission('view_dashboard') ? 'dashboard' : getFirstAllowedView();
  }

  function getFirstAllowedView() {
    const directView = getDirectLandingViewOrNull();
    if (directView) return directView;
    const keys = Object.keys(VIEW_PERM_MAP);
    for (let i = 0; i < keys.length; i++) {
      if (hasPermission(VIEW_PERM_MAP[keys[i]])) return keys[i];
    }
    return 'login';
  }

  function hasPermission(permKey) {
    if (!permKey || permKey === 'public') return true;
    const activeRole = session ? session.role : 'Public';
    const def = getRoleDef(activeRole);
    const rowMeta = PERMISSION_ROWS.find(r => r.key === permKey);
    if (rowMeta && rowMeta.isModeFlag) {
      if (!def || def.lockedAllTrue || def.loginScope === 'admin') return false;
      const roleMap = (db.rolePermissions && db.rolePermissions[def.key]) || {};
      return !!roleMap[permKey];
    }
    if (def && def.lockedAllTrue) return true;
    const roleMap = (db.rolePermissions && db.rolePermissions[def ? def.key : activeRole]) || {};
    if (activeRole === 'Admin' && permKey in roleMap === false) return true;
    return !!roleMap[permKey];
  }

  function applyThemeAndPermissions() {
    document.body.classList.remove(...ROLE_THEME_CLASSES);
    let themeCls = 'theme-guest';
    let roleTitle = '🌐 ' + getRoleDef('Public').label;
    let welcomeLine = 'पब्लिक एक्सेस (खुला क्लाइंट)';
    let headerPill = '';
    let showHeaderPill = false;
    let mobBadge = 'पब्लिक';

    if (session) {
      const isUserMasterSess = session.authSource === 'user_master' || (session.role !== 'Dealer' && session.role !== 'End User');
      if (isUserMasterSess) {
        const liveAdm = (db.admins || []).find(
          a => a.id === session.id || String(a.userId || '').toLowerCase() === String(session.userId || '').toLowerCase()
        );
        if (liveAdm) {
          const syncedRole = resolvePermissionRoleFromUserRole(liveAdm.role);
          if (session.role !== syncedRole || session.adminRoleLabel !== liveAdm.role || session.authSource !== 'user_master') {
            session.role = syncedRole;
            session.adminRoleLabel = liveAdm.role || syncedRole;
            session.authSource = 'user_master';
            saveSession(session);
          }
        }
        const admName = (liveAdm && liveAdm.name) || session.name || session.userId;
        const admUid = (liveAdm && liveAdm.userId) || session.userId || '';
        const admRoleLbl = formatUserMasterRoleLabel((liveAdm && liveAdm.role) || session.adminRoleLabel || session.role);
        themeCls = usesAdminSidebarLayout(session.role) ? 'theme-admin' : 'theme-guest';
        roleTitle = admRoleLbl;
        welcomeLine = `👤 ${admName}${admUid ? ' (' + admUid + ')' : ''}`;
        headerPill = `👤 ${admName}${admUid ? ' (' + admUid + ')' : ''}`;
        showHeaderPill = true;
        mobBadge = admRoleLbl;
      } else if (session.role === 'Dealer') {
        const liveDlr = (db.dealers || []).find(d => d.id === session.id || String(d.userId || '').toLowerCase() === String(session.userId || '').toLowerCase());
        const dlrName = (liveDlr && liveDlr.name) || session.name || session.userId;
        themeCls = 'theme-dealer';
        roleTitle = `DEALER : ${dlrName}`;
        welcomeLine = `👤 ${dlrName}`;
        headerPill = '';
        showHeaderPill = false;
        mobBadge = getRoleDef('Dealer').label;
      } else {
        const liveEu = (db.registrations || []).find(r => r.id === session.id || r.mobile === session.mobile);
        const euName = (liveEu && liveEu.name) || session.name || session.userId;
        themeCls = 'theme-enduser';
        roleTitle = `USER : ${String(euName || '').toUpperCase()}`;
        welcomeLine = `👤 ${euName}`;
        headerPill = '';
        showHeaderPill = false;
        mobBadge = getRoleDef('End User').label;
      }
    }
    document.body.classList.add(themeCls);
    const isDirectAttMode = isDirectAttOnlyModeActive();
    const isDirectRegMode = !isDirectAttMode && isDirectRegOnlyModeActive();
    const isAnyDirectMode = isDirectAttMode || isDirectRegMode;
    document.body.classList.toggle('direct-att-only-mode', isDirectAttMode);
    document.body.classList.toggle('direct-reg-only-mode', isDirectRegMode);
    document.body.classList.toggle('direct-landing-only-mode', isAnyDirectMode);
    $('directModeFooterAuthWrap')?.classList.toggle('hidden', !isDirectRegMode);
    $('attDirectModeFooterAuthWrap')?.classList.toggle('hidden', !isDirectAttMode);
    if ($('loginBackToRegBtn')) {
      $('loginBackToRegBtn').classList.toggle('hidden', !isAnyDirectMode);
      $('loginBackToRegBtn').setAttribute('data-view', isDirectAttMode ? 'attendance' : 'registration');
      $('loginBackToRegBtn').textContent = isDirectAttMode ? '← उपस्थिति पर वापस जाएँ' : '← रजिस्ट्रेशन फॉर्म पर वापस जाएँ';
    }

    if ($('sidebarRoleTitle')) $('sidebarRoleTitle').textContent = roleTitle;
    if ($('sidebarUserWelcome')) $('sidebarUserWelcome').textContent = welcomeLine;
    if ($('headerModeChip')) $('headerModeChip').textContent = roleTitle;
    if ($('headerLoggedUserPill')) {
      $('headerLoggedUserPill').textContent = headerPill;
      $('headerLoggedUserPill').classList.toggle('hidden', !showHeaderPill);
    }
    if ($('mobileSessionBadge')) $('mobileSessionBadge').textContent = mobBadge;

    if ($('sidebarTopAuthBtn')) $('sidebarTopAuthBtn').textContent = session ? 'स्विच / पोर्टल' : 'LOGIN';
    if ($('headerAuthBtn')) {
      $('headerAuthBtn').textContent = session ? '🚪 लॉगआउट' : '🔐 लॉगिन करें';
      $('headerAuthBtn').classList.toggle('is-logout', !!session);
    }
    if ($('mobileTopAuthBtn')) {
      $('mobileTopAuthBtn').textContent = session ? '🚪 लॉगआउट' : '🔐 लॉगिन करें';
      $('mobileTopAuthBtn').classList.toggle('is-logout', !!session);
    }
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
    syncDashCarouselVisibility();
    applyRegistrationMasterConfig();
    renderTopRoleNavBar();
    renderGroupTopSubNavBar();
    syncAttendanceCardModeUI();
  }

  const SIDEBAR_GROUP_META = {
    master: { title: '⚙️ मास्टर सेटअप', domId: 'group-master' }
  };

  function getGroupPermittedItems(groupName) {
    const meta = SIDEBAR_GROUP_META[groupName];
    if (!meta) return [];
    const container = $(meta.domId);
    if (!container) return [];
    return Array.from(container.querySelectorAll('[data-view]'))
      .map(btn => ({
        view: btn.getAttribute('data-view'),
        label: (btn.textContent || '').trim()
      }))
      .filter(it => it.view && hasPermission(VIEW_PERM_MAP[it.view]));
  }

  function findGroupForView(viewName) {
    if (!viewName) return null;
    const grp = document.querySelector(`.sidebar .nav-group [data-view="${viewName}"]`)?.closest('.nav-group');
    return grp ? grp.getAttribute('data-group') : null;
  }

  function renderGroupTopSubNavBar() {
    const bar = $('groupTopSubNavBar');
    const activeGroup = findGroupForView(currentView);
    document.querySelectorAll('.sidebar [data-open-group], #topRoleNavBar [data-open-group]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-open-group') === activeGroup);
    });
    if (!bar) return;
    if (!activeGroup || shouldFlattenTopNavGroups()) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    const items = getGroupPermittedItems(activeGroup);
    if (!items.length) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    const meta = SIDEBAR_GROUP_META[activeGroup];
    const activeNavKey = (currentView === 'm-permissions' && activeUserMgmtTab === 'users') ? 'm-admin' : currentView;
    bar.classList.remove('hidden');
    bar.innerHTML =
      `<span class="group-top-label">${esc(meta.title)} ›</span>` +
      items
        .map(
          it =>
            `<button type="button" class="group-top-tab ${it.view === activeNavKey ? 'active' : ''}" data-view="${esc(it.view)}">${esc(it.label)}</button>`
        )
        .join('');
  }

  function renderTopRoleNavBar() {
    const isPublicOrUser = isTopNavPublicLayoutSession();
    const topNav = $('topRoleNavBar');
    const sideTopIcons = $('sidebarTopMirrorIcons');
    if (sideTopIcons) {
      sideTopIcons.classList.toggle('hidden', !isPublicOrUser);
      const mirrorAuthBtn = $('sidebarMirrorAuthBtn');
      if (mirrorAuthBtn) {
        const icoEl = mirrorAuthBtn.querySelector('.sb-ico');
        const lblEl = mirrorAuthBtn.querySelector('.mini-lbl');
        if (session) {
          if (icoEl) icoEl.textContent = '🚪';
          if (lblEl) lblEl.textContent = 'लॉगआउट';
          mirrorAuthBtn.title = 'लॉगआउट करें';
        } else {
          if (icoEl) icoEl.textContent = '🔐';
          if (lblEl) lblEl.textContent = 'लॉगिन';
          mirrorAuthBtn.title = 'लॉगिन करें';
        }
      }
    }
    if (!topNav) return;
    topNav.classList.toggle('hidden', !isPublicOrUser);
    if (!isPublicOrUser) {
      topNav.innerHTML = '';
      return;
    }

    const primaryItems = [
      { view: 'dashboard', ico: '🏠', htmlLabel: 'डैशबोर्ड', cls: 'top-nav-yellow top-nav-dash-lg' },
      { view: 'registration', ico: '📝', htmlLabel: 'ऑनलाइन रजिस्ट्रेशन', cls: 'top-nav-red top-nav-reg-pair' }
    ].filter(it => hasPermission(VIEW_PERM_MAP[it.view]));

    const restItems = [
      { view: 'software', ico: '💰', label: 'सॉफ्टवेयर एवं कीमत', cls: '' },
      { view: 'workshops', ico: '📅', label: 'आगामी वर्कशॉप', cls: '' },
      { view: 'add-user', ico: '➕', label: 'नए सदस्य जोड़ें', cls: '' },
      { view: 'help', ico: '❓', label: 'सहायता / अनुरोध / सुझाव', cls: '' },
      { view: 'attendance', ico: '📍', label: 'उपस्थिति (Attendance)', cls: '' },
      { view: 'r-workshop', ico: '📋', label: 'कुल रजिस्ट्रेशन', cls: 'top-nav-red' },
      { view: 'r-followup', ico: '📞', label: 'फॉलोअप', cls: 'top-nav-red' },
      { view: 'r-credentials', ico: '🔑', label: 'पार्टी लिस्ट', cls: 'top-nav-red' }
    ].filter(it => hasPermission(VIEW_PERM_MAP[it.view]));

    const activeGroup = findGroupForView(currentView);
    const activeNavKey = (currentView === 'm-permissions' && activeUserMgmtTab === 'users') ? 'm-admin' : currentView;
    const flattenAllGroups = shouldFlattenTopNavGroups();
    const FLAT_GROUP_ICONS = { master: '🛠️' };
    let groupAreaHtml = '';
    if (flattenAllGroups) {
      groupAreaHtml = ['master']
        .map(gName => {
          const ico = FLAT_GROUP_ICONS[gName] || '';
          return getGroupPermittedItems(gName)
            .map(
              it =>
                `<button type="button" class="top-nav-btn ${activeNavKey === it.view ? 'active' : ''}" data-view="${esc(it.view)}">${ico} ${esc(it.label)}</button>`
            )
            .join('');
        })
        .join('');
    } else {
      groupAreaHtml = ['master']
        .filter(gName => getGroupPermittedItems(gName).length > 0)
        .map(gName => {
          const meta = SIDEBAR_GROUP_META[gName];
          return `<button type="button" class="top-nav-btn ${activeGroup === gName ? 'active' : ''}" data-open-group="${esc(gName)}">${esc(meta.title)}</button>`;
        })
        .join('');
    }
    const backupBtnHtml = hasPermission(VIEW_PERM_MAP.backup)
      ? `<button type="button" class="top-nav-btn ${currentView === 'backup' ? 'active' : ''}" data-view="backup">⚙️ बैकअप व सेटिंग्स</button>`
      : '';

    const primaryHtml = primaryItems.length
      ? `<div class="top-nav-primary-row">${primaryItems
        .map(
          it =>
            `<button type="button" class="top-nav-btn ${it.cls} ${currentView === it.view ? 'active' : ''}" data-view="${esc(it.view)}">${it.ico} ${it.htmlLabel}</button>`
        )
        .join('')}</div>`
      : '';

    const restButtonsHtml = restItems
      .map(
        it =>
          `<button type="button" class="top-nav-btn ${it.cls} ${currentView === it.view ? 'active' : ''}" data-view="${esc(it.view)}">${it.ico} ${esc(it.label)}</button>`
      )
      .join('') + groupAreaHtml + backupBtnHtml;

    const restHtml = restButtonsHtml
      ? `<div class="top-nav-rest-row">${restButtonsHtml}</div>`
      : '';

    topNav.innerHTML = primaryHtml + restHtml;
  }

  function getSlideAllowedMap() {
    const masterOn = hasPermission('view_dash_carousel');
    const allowFeat = masterOn && hasPermission('dash_slide_features');
    const allowBen = masterOn && hasPermission('dash_slide_benefits');
    const mainCalc = getPricingCalc((getActiveItemsList()[0] || {}).pricing);
    const allowMrp = masterOn && hasPermission('dash_slide_mrp') && mainCalc.mrpEnabled !== false;
    const allowLaunch = masterOn && hasPermission('dash_slide_launching') && mainCalc.offer1Enabled !== false;
    const allowWsOffer = masterOn && hasPermission('dash_slide_ws_offer');
    return {
      0: allowFeat,
      1: allowBen,
      2: allowMrp || allowLaunch || allowWsOffer,
      allowMrp,
      allowLaunch,
      allowWsOffer
    };
  }

  const DEFAULT_DASH_BANNER_SRC = 'banner.jpg?v=20261223l';
  const DEFAULT_DASH_SIDE_BANNER_SRC = 'ai-power-banner.jpg?v=20261223l';
  const DEFAULT_DASH_EVENT_BANNER_SRC = 'workshop-event-banner.jpg?v=20261224a';

  function setBannerImageWithFallback(imgEl, src, fallbackSrc) {
    if (!imgEl) return;
    if (imgEl.getAttribute('src') !== src) imgEl.src = src;
    imgEl.onerror = () => {
      if (imgEl.getAttribute('src') !== fallbackSrc) imgEl.src = fallbackSrc;
    };
  }

  function applyDashboardBannerFromSettings() {
    const s = (db && db.settings) || {};
    const customMainSrc = typeof s.dashboardBannerDataUrl === 'string' ? s.dashboardBannerDataUrl.trim() : '';
    const customSideSrc = typeof s.dashboardSideBannerDataUrl === 'string' ? s.dashboardSideBannerDataUrl.trim() : '';
    const customEventSrc = typeof s.dashboardEventBannerDataUrl === 'string' ? s.dashboardEventBannerDataUrl.trim() : '';
    const mainSrc = customMainSrc || DEFAULT_DASH_BANNER_SRC;
    const sideSrc = customSideSrc || DEFAULT_DASH_SIDE_BANNER_SRC;
    const eventSrc = customEventSrc || DEFAULT_DASH_EVENT_BANNER_SRC;
    const isSingle = s.dashboardBannerStyle === 'single';

    [
      { card: $('dashBannerCard'), side: $('dashSideBannerImg'), main: $('dashBannerImg') },
      { card: $('regDirectBannerCard'), side: $('regDirectSideBannerImg'), main: $('regDirectBannerImg') },
      { card: $('attDirectBannerCard'), side: $('attDirectSideBannerImg'), main: $('attDirectBannerImg') }
    ].forEach(pair => {
      if (pair.card) pair.card.classList.toggle('is-single-banner', isSingle);
      setBannerImageWithFallback(pair.side, sideSrc, DEFAULT_DASH_SIDE_BANNER_SRC);
      setBannerImageWithFallback(pair.main, mainSrc, DEFAULT_DASH_BANNER_SRC);
    });
    $('regDirectBannerCard')?.classList.toggle('hidden', !isDirectRegOnlyModeActive());
    $('attDirectBannerCard')?.classList.toggle('hidden', !isDirectAttOnlyModeActive());

    const eventCard = $('dashEventBannerCard');
    const eventEnabled = s.dashboardEventBannerEnabled !== false;
    if (eventCard) eventCard.classList.toggle('hidden', !eventEnabled);
    setBannerImageWithFallback($('dashEventBannerImg'), eventSrc, DEFAULT_DASH_EVENT_BANNER_SRC);

    const canEditBanner = !!(session && isAdminOrSuper(session.role) && hasPermission('view_backup'));
    $('dashBannerEditQuickBtn')?.classList.toggle('hidden', !canEditBanner);
    $('dashEventBannerEditQuickBtn')?.classList.toggle('hidden', !canEditBanner);
  }

  function syncDashCarouselVisibility() {
    applyDashboardBannerFromSettings();
    const bannerCard = $('dashBannerCard');
    if (bannerCard) bannerCard.classList.toggle('hidden', !hasPermission('view_dash_banner'));
    const box = $('dashCarouselBox');
    const bar = $('dashCarouselHiddenBar');
    const hideBtn = $('hideDashCarouselBtn');
    const isAdminOrDealer = !!(session && isPrivilegedDeskRole(session.role));
    const map = getSlideAllowedMap();
    const allowedIndices = [0, 1, 2].filter(i => map[i]);
    const awaitingInitialCloudPerms = !_bootHadSavedStorage && !_cloudInitialPullOk && !_bootInitialPullTimedOut &&
      typeof window !== 'undefined' && /^https?:$/i.test((window.location && window.location.protocol) || '') &&
      (!session || session.role === 'End User');
    const permAllows = allowedIndices.length > 0 && !awaitingInitialCloudPerms;

    if (hideBtn) hideBtn.classList.toggle('hidden', !isAdminOrDealer);

    [0, 1, 2].forEach(i => {
      const tabBtn = document.querySelector(`#dashSlideTabs .slide-tab-btn[data-slide="${i}"]`);
      const panelEl = document.querySelector(`.carousel-slide[data-slide-panel="${i}"]`);
      const ok = !!map[i];
      if (tabBtn) tabBtn.classList.toggle('hidden', !ok);
      if (panelEl) panelEl.classList.toggle('hidden', !ok);
    });

    const unifiedBtn = document.querySelector('#dashSlideTabs .slide-tab-btn[data-slide="2"]');
    if (unifiedBtn) {
      if (map.allowLaunch && map.allowWsOffer) {
        unifiedBtn.textContent = '🎁 सॉफ्टवेयर लॉन्चिंग ऑफर एवं वर्कशॉप डे स्पेशल ऑफर';
      } else if (map.allowMrp && map.allowWsOffer) {
        unifiedBtn.textContent = '🎁 MRP एवं वर्कशॉप डे स्पेशल ऑफर';
      } else if (map.allowWsOffer) {
        unifiedBtn.textContent = '🎁 वर्कशॉप डे स्पेशल ऑफर';
      } else if (map.allowLaunch) {
        unifiedBtn.textContent = '💰 सॉफ्टवेयर लॉन्चिंग ऑफर';
      } else {
        unifiedBtn.textContent = '🏷️ एमआरपी (MRP)';
      }
    }

    const launchBookBtn = $('dashLaunchBookBtn');
    if (launchBookBtn) {
      launchBookBtn.classList.toggle('hidden', !(map.allowLaunch || map.allowMrp));
      launchBookBtn.textContent = map.allowLaunch ? '🛒 लॉन्चिंग ऑफर पर बुक करें' : '🛒 अभी बुक करें';
    }
    $('dashWsOfferBookBtn')?.classList.toggle('hidden', !map.allowWsOffer);

    if (!permAllows) {
      box?.classList.add('hidden');
      bar?.classList.add('hidden');
      clearInterval(slideInterval);
      return;
    }

    if (!map[currentSlideIdx]) {
      showSlide(allowedIndices[0]);
    }

    const hiddenMap = (db.settings && db.settings.carouselManualHidden) || {};
    const manuallyHidden = isAdminOrDealer && !!hiddenMap[session.role];

    box?.classList.toggle('hidden', manuallyHidden);
    bar?.classList.toggle('hidden', !manuallyHidden);
    if (manuallyHidden) {
      clearInterval(slideInterval);
    } else if (slidePlaying && currentView === 'dashboard') {
      startCarouselTimer();
    }
  }

  /* ==========================================================================
     NAVIGATION & ROUTING
     ========================================================================== */
  function closeMobileSidebar() {
    $('sidebar')?.classList.remove('open');
    $('sidebarBackdrop')?.classList.add('hidden');
  }

  function navigateTo(viewName, skipHashUpdate) {
    let target = viewName || getHomeViewForCurrentSession();
    const directView = getDirectLandingViewOrNull();
    if (directView && target !== directView && target !== 'login') {
      target = directView;
    }
    if (target === 'm-admin') {
      if (hasPermission('view_m_admin')) {
        activeUserMgmtTab = 'users';
        target = 'm-permissions';
      } else {
        target = hasPermission('view_m_permissions') ? 'm-permissions' : getFirstAllowedView();
      }
    } else if (target === 'm-permissions' && hasPermission('view_m_permissions')) {
      activeUserMgmtTab = 'permissions';
    }
    const perm = VIEW_PERM_MAP[target];
    if (perm && !hasPermission(perm)) {
      if (target === 'm-permissions' && hasPermission('view_m_admin')) {
        activeUserMgmtTab = 'users';
      } else if (!session) {
        target = 'login';
        showToast('इस सेक्शन को देखने के लिए कृपया लॉगिन करें।');
      } else {
        showToast('आपके रोल (' + session.role + ') के लिए यह अनुमति बंद है।');
        target = getFirstAllowedView();
      }
    }

    const section = $('view-' + target);
    if (!section) target = getFirstAllowedView();
    if (target !== 'attendance') stopAttendanceQrScanner();
    if (target !== 'm-member') _partyEditReturnCtx = null;
    currentView = target;

    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    $('view-' + target)?.classList.add('active');

    const activeNavKey = (target === 'm-permissions' && activeUserMgmtTab === 'users') ? 'm-admin' : target;
    document.querySelectorAll('.sidebar [data-view], #topRoleNavBar [data-view], #groupTopSubNavBar [data-view]').forEach(btn => {
      const match = btn.getAttribute('data-view') === activeNavKey;
      btn.classList.toggle('active', match);
    });
    renderGroupTopSubNavBar();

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
      case 'm-category':
        renderAdminCategoryView();
        break;
      case 'm-workshop':
        renderAdminWorkshopsView();
        break;
      case 'm-regmaster':
        renderAdminRegMasterView();
        break;
      case 'm-price':
        renderAdminPricingView();
        break;
      case 'm-partner':
        renderAdminPartnersView();
        break;
      case 'm-staff':
        renderAdminStaffView();
        break;
      case 'm-datasource':
        renderAdminDataSourceView();
        break;
      case 'm-admin':
        renderAdminUsersView();
        break;
      case 'm-member':
        renderAdminMembersView();
        break;
      case 'm-customer':
        renderAdminCustomerMasterView();
        break;
      case 'm-whatsapp':
        renderAdminWaMasterView();
        break;
      case 'm-permissions':
        renderPermissionsMatrix();
        renderAdminUsersView();
        syncUserMgmtTabsUI();
        break;
      case 'r-workshop':
        if (_skipNextWorkshopFilterReset) {
          _skipNextWorkshopFilterReset = false;
        } else {
          resetWorkshopReportFilters();
        }
        renderWorkshopReportView();
        break;
      case 'r-followup':
        renderFollowupReportView();
        break;
      case 'r-credentials':
        renderCredentialsReportView();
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
  function buildPricingHtml(calc, showHeading, forceShowAll) {
    const withTitle = showHeading !== false;
    const showMrp = (forceShowAll ? true : hasPermission('dash_slide_mrp')) && calc.mrpEnabled !== false;
    const showLaunchPerm = forceShowAll ? true : hasPermission('dash_slide_launching');
    const showLaunch = showLaunchPerm && calc.offer1Enabled !== false;
    const showWsOffer = forceShowAll ? true : hasPermission('dash_slide_ws_offer');
    const showLeft = showMrp || showLaunch;
    const bonusLines = [];
    if (calc.offerEarlyEnabled) {
      bonusLines.push(
        `<div><strong>ऑफर 3 — ${esc(calc.offerEarlyTitle)} (प्रथम ${calc.offerEarlyCount} सदस्य):</strong> ${esc(formatOfferRate(calc.offerEarlyType, calc.offerEarlyValue))} छूट</div>`
      );
    }
    if (calc.offerFirstBookEnabled) {
      bonusLines.push(
        `<div><strong>ऑफर 4 — ${esc(calc.offerFirstBookTitle)} (प्रथम ${calc.offerFirstBookCount} बुकिंग):</strong> ${esc(formatOfferRate(calc.offerFirstBookType, calc.offerFirstBookValue))} छूट</div>`
      );
    }

    const bonusRightText =
      calc.offerEarlyEnabled && calc.offerFirstBookEnabled && calc.earlyAmt !== calc.firstBookAmt
        ? `${calc.earlyAmt} Rs. / ${calc.firstBookAmt} Rs.`
        : `${calc.displayBonusAmt} Rs.`;

    const bottomNotes = [];
    if (showWsOffer && calc.offer4Enabled && calc.offer4Title) {
      bottomNotes.push(`<div class="ps-offer4-note"><strong>ऑफर 5 (विशेष नोट):</strong> ${esc(calc.offer4Title)}</div>`);
    }
    if (showWsOffer && calc.offer5Enabled && calc.offer5Title) {
      bottomNotes.push(
        `<div class="ps-offer5-note"><strong>ऑफर 6:</strong> ${esc(calc.offer5Title)}${calc.offer5Amt > 0 ? ' (अतिरिक्त छूट: ' + calc.offer5Amt + ' Rs.)' : ''}</div>`
      );
    }
    if (calc.offerNote) {
      bottomNotes.push(`<div class="muted-note">${esc(calc.offerNote)}</div>`);
    }

    const leftHeadText =
      showMrp && showLaunch
        ? 'सॉफ्टवेयर एमआरपी व ऑफर 1 (सामान्य ऑफर)'
        : showMrp
          ? 'सॉफ्टवेयर एमआरपी (MRP)'
          : 'सॉफ्टवेयर लॉन्चिंग ऑफर (ऑफर 1)';

    const leftSideHtml = showLeft
      ? `
      <div class="ps-split-pane">
        <div class="ps-col-head">${leftHeadText}</div>
        ${showMrp ? `
        <div class="ps-row">
          <div class="ps-label-strong">SOFTWARE MRP</div>
          <div class="ps-right-col">${Math.round(calc.mrp)} Rs.</div>
        </div>` : ''}
        ${showLaunch ? `
        <div class="ps-row">
          <div class="ps-label-norm">
            <strong>ऑफर 1:</strong> ${esc(calc.discountName)} (${calc.discPct}%)
            ${calc.discountBadge ? `<span class="ps-tag-red">${esc(calc.discountBadge)}</span>` : ''}
          </div>
          <div class="ps-right-col"><span class="ps-save-red">बचत</span> ${Math.round(calc.discAmt)} Rs.</div>
        </div>
        <div class="ps-dash-line"></div>
        <div class="ps-row">
          <div class="ps-label-strong">TOTAL PRICE (बिना उपस्थिति फुल रेट)</div>
          <div class="ps-right-col">${Math.round(calc.afterDisc)} Rs.</div>
        </div>
        <div class="ps-words">(${esc(numberToEnglishWords(calc.afterDisc))})</div>` : (showLaunchPerm && calc.offer1Enabled === false ? `
        <div class="ps-row">
          <div class="ps-label-norm"><strong>ऑफर 1:</strong> ${esc(calc.discountName)}</div>
          <div class="ps-right-col muted-note">बंद (पूर्ण MRP लागू)</div>
        </div>
        <div class="ps-dash-line"></div>
        <div class="ps-row">
          <div class="ps-label-strong">TOTAL PRICE (पूर्ण MRP)</div>
          <div class="ps-right-col">${Math.round(calc.afterDisc)} Rs.</div>
        </div>` : '')}
      </div>
    `
      : '';

    const rightSideHtml = showWsOffer
      ? `
      <div class="ps-split-pane">
        <h4 class="ps-subhead">वर्कशॉप डे स्पेशल ऑफर (केवल उपस्थित सदस्यों हेतु)</h4>
        ${calc.offerEnabled
        ? `
          <div class="ps-row">
            <div class="ps-label-norm"><strong>ऑफर - 02</strong> ${esc(calc.offerTitle)}${calc.offerExtraType === 'percent' ? ' (' + calc.offerExtraValue + '%)' : ''} :</div>
            <div class="ps-right-col">${Math.round(calc.extraAmt)} Rs.</div>
          </div>
          ${bonusLines.length
          ? `
            <div class="ps-bonus-row">
              <div class="ps-bonus-list">
                ${bonusLines.join('')}
                <div class="ps-rule-box">नियम: ऑफर 3 और ऑफर 4 में से केवल एक ही बोनस लागू होगा।</div>
              </div>
              <div class="ps-right-col">${esc(bonusRightText)}</div>
            </div>
          `
          : ''
        }
          ${calc.offer5Enabled && calc.offer5Amt > 0
          ? `
            <div class="ps-row mt-8">
              <div class="ps-label-norm"><strong>ऑफर - 06</strong> ${esc(calc.offer5Title || 'कस्टम ऑफर')}${calc.offer5Type === 'percent' ? ' (' + calc.offer5Value + '%)' : ''} :</div>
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
        : '<p class="muted-note" style="text-align:center;margin-top:8px;">अभी वर्कशॉप डे स्पेशल ऑफर बंद है — स्टैंडर्ड प्राइस लागू।</p>'
      }
      </div>
    `
      : '';

    return `
      <div class="price-sheet-box">
        ${withTitle ? '<h3 class="ps-main-title">सॉफ्टवेयर प्राइसिंग एवं वर्कशॉप स्पेशल ऑफर</h3>' : ''}
        <div class="${showLeft && showWsOffer ? 'ps-split-grid' : ''}">
          ${leftSideHtml}
          ${showLeft && showWsOffer ? '<div class="ps-split-divider" aria-hidden="true"></div>' : ''}
          ${rightSideHtml}
        </div>
        ${bottomNotes.length ? `<div class="ps-bottom-notes">${bottomNotes.join('')}</div>` : ''}
      </div>
    `;
  }

  function showSlide(idx) {
    const panels = document.querySelectorAll('.carousel-slide[data-slide-panel]');
    if (!panels.length) return;
    const map = getSlideAllowedMap();
    const allowed = [0, 1, 2].filter(i => map[i]);
    if (!allowed.length) return;
    let target = ((idx % panels.length) + panels.length) % panels.length;
    if (!map[target]) {
      const next = allowed.find(i => i >= target);
      target = next !== undefined ? next : allowed[0];
    }
    currentSlideIdx = target;
    panels.forEach(p => {
      p.classList.toggle('active', Number(p.getAttribute('data-slide-panel')) === currentSlideIdx);
    });
    document.querySelectorAll('#dashSlideTabs .slide-tab-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-slide')) === currentSlideIdx);
    });
    if (currentSlideIdx === 2) syncWsOfferBookBtnState();
  }

  function startCarouselTimer() {
    clearInterval(slideInterval);
    if (!slidePlaying) return;
    slideInterval = setInterval(() => {
      if (currentView === 'dashboard') {
        showSlide(currentSlideIdx + 1);
      }
    }, 9000);
  }

  function parseWorkshopStartMinutes(timeStr) {
    const m = String(timeStr || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
    if (!m) return 0;
    let hr = Number(m[1]) || 0;
    const min = Number(m[2]) || 0;
    const meridiem = (m[3] || '').toUpperCase();
    if (meridiem === 'PM' && hr < 12) hr += 12;
    else if (meridiem === 'AM' && hr === 12) hr = 0;
    return hr * 60 + min;
  }

  function getWorkshopDaySpecialOfferWindowStatus(nowDate) {
    const now = nowDate instanceof Date ? nowDate : new Date();
    const y = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const dy = String(now.getDate()).padStart(2, '0');
    const todayIso = `${y}-${mo}-${dy}`;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const allowedWs = sortedWorkshops(db.workshops).filter(
      w => isWorkshopAllowedByCategory(w) && w.status !== 'Expired' && w.status !== 'Completed'
    );
    const todayList = allowedWs.filter(w => String(w.date || '') === todayIso);
    const activeToday = todayList.filter(w => nowMinutes >= parseWorkshopStartMinutes(w.time));
    const nextWs = allowedWs.find(w => String(w.date || '') >= todayIso) || null;
    return {
      active: activeToday.length > 0,
      todayList,
      activeToday,
      nextWs,
      todayIso
    };
  }

  function syncWsOfferBookBtnState() {
    const btn = $('dashWsOfferBookBtn');
    if (!btn) return;
    const st = getWorkshopDaySpecialOfferWindowStatus();
    btn.classList.toggle('is-inactive', !st.active);
    btn.setAttribute('aria-disabled', st.active ? 'false' : 'true');
    if (st.active) {
      btn.textContent = '🎁 अभी बुक करें (वर्कशॉप ऑफर)';
      btn.title = 'वर्कशॉप डे स्पेशल ऑफर अभी सक्रिय है (रात 12:00 बजे तक)';
    } else {
      btn.textContent = '🎁 वर्कशॉप डे स्पेशल बुक करें';
      btn.title = 'यह ऑफर केवल वर्कशॉप वाले दिन स्टार्टिंग टाइम से रात 12:00 बजे तक सक्रिय रहता है';
    }
  }

  function openWsOfferInactiveModal() {
    const st = getWorkshopDaySpecialOfferWindowStatus();
    const hintBox = $('wsOfferInactiveNextHint');
    if (hintBox) {
      if (st.todayList && st.todayList.length) {
        const w = st.todayList[0];
        hintBox.innerHTML =
          `📅 <strong>आज का आगामी प्रोग्राम:</strong> ${esc(w.title || w.city)}<br>` +
          `🕒 <strong>एक्टिव समय:</strong> आज ${esc(w.time || '')} से रात 12:00 बजे तक`;
        hintBox.classList.remove('hidden');
      } else if (st.nextWs) {
        const w = st.nextWs;
        hintBox.innerHTML =
          `📅 <strong>आगामी वर्कशॉप:</strong> ${esc(fmtDateIN(w.date))} · ${esc(w.city)} (${esc(w.time || '')})<br>` +
          `स्थान: ${esc(w.venue || '-')}`;
        hintBox.classList.remove('hidden');
      } else {
        hintBox.classList.add('hidden');
      }
    }
    $('wsOfferInactiveModal')?.classList.remove('hidden');
  }

  function getAdminWorkshopAttendanceStats(wsId, visitStatsArg) {
    const visitStats = visitStatsArg || getMemberVisitStatsMap();
    const wsRegs = (db.registrations || []).filter(r => r.workshopId === wsId);
    let presentCnt = 0;
    let repeatRegCnt = 0;
    let repeatAttCnt = 0;
    wsRegs.forEach(r => {
      const isAtt = r.status === 'Attended';
      const isRep = (visitStats.countByKey[getMemberKeyForReg(r)] || 1) > 1;
      if (isAtt) presentCnt++;
      if (isRep) {
        repeatRegCnt++;
        if (isAtt) repeatAttCnt++;
      }
    });
    return { presentCnt, repeatRegCnt, repeatAttCnt };
  }

  function renderWorkshopStatsPillsHtml(wsId, booked, attStats, isAdminRole, stacked) {
    if (!isAdminRole) return '';
    const canDrill = !!(isAdminRole && hasPermission(VIEW_PERM_MAP['r-workshop']));
    const mbStyle = stacked ? ' style="margin-bottom:4px;"' : '';
    const regPill = canDrill
      ? `<button type="button" class="sch-reg-count-pill sch-pill-btn" data-open-ws-report="${esc(wsId)}:all:all"${mbStyle} title="इस वर्कशॉप की कुल रजिस्ट्रेशन रिपोर्ट खोलें">👥 कुल रजिस्ट्रेशन: <strong>${booked}</strong></button>`
      : `<${stacked ? 'div' : 'span'} class="sch-reg-count-pill"${mbStyle}>👥 कुल रजिस्ट्रेशन: <strong>${booked}</strong></${stacked ? 'div' : 'span'}>`;
    if (!isAdminRole || !attStats) return regPill;

    const tag = stacked ? 'div' : 'span';
    const attPill = canDrill
      ? `<button type="button" class="sch-att-live-pill sch-pill-btn" data-open-ws-report="${esc(wsId)}:all:present"${mbStyle} title="उपस्थित मेंबर्स की रिपोर्ट खोलें">✔ उपस्थित: <strong>${attStats.presentCnt}</strong></button>`
      : `<${tag} class="sch-att-live-pill"${mbStyle}>✔ उपस्थित: <strong>${attStats.presentCnt}</strong></${tag}>`;

    const repPill = canDrill
      ? `<${tag} class="sch-att-repeat-pill has-links"${mbStyle}>
           <button type="button" class="sch-repeat-subbtn" data-open-ws-report="${esc(wsId)}:repeat:present" title="रिपीट अटेंडेंस रिपोर्ट खोलें">🔁 रिपीट अटेंडेंस: <strong>${attStats.repeatAttCnt}</strong></button>
           <span class="sch-repeat-sep">·</span>
           <button type="button" class="sch-repeat-subbtn" data-open-ws-report="${esc(wsId)}:repeat:all" title="कुल रिपीट मेंबर्स रिपोर्ट खोलें">कुल रिपीट: <strong>${attStats.repeatRegCnt}</strong></button>
         </${tag}>`
      : `<${tag} class="sch-att-repeat-pill"${mbStyle}>🔁 रिपीट अटेंडेंस: <strong>${attStats.repeatAttCnt}</strong> (कुल रिपीट: ${attStats.repeatRegCnt})</${tag}>`;

    return `${regPill}${repPill ? `${attPill}${repPill}` : attPill}`;
  }

  function renderScheduleRowHtml(ws) {
    const booked = getBookedCount(ws.id);
    const rem = Math.max(0, (Number(ws.capacity) || 0) - booked);
    const closed = !isWsOpen(ws) || rem <= 0;
    const cat = getWorkshopCategory(ws);
    const isAdminRole = canViewLiveWorkshopStats();
    const attStats = isAdminRole ? getAdminWorkshopAttendanceStats(ws.id) : null;
    return `
      <div class="schedule-row">
        <div class="sch-date-col">
          <div>${esc(getHindiDayName(ws.date))} ${esc(fmtDateIN(ws.date))}</div>
          <div class="muted-note">${esc(ws.time)}</div>
        </div>
        <div class="sch-city-col">
          <div>${esc(ws.city)}</div>
          <div class="muted-note">${esc(cat && cat.typeLabel ? cat.typeLabel + ' · ' : '')}${esc(ws.duration || '-')}</div>
        </div>
        <div class="sch-venue-col">
          <div><strong>${esc(ws.title)}</strong></div>
          <div class="muted-note">${esc(ws.venue)}</div>
        </div>
        <div class="sch-org-col">
          <div><strong>${esc(orgHindi(ws.organizerType))}</strong></div>
          <div>${esc(ws.organizerName)}</div>
          <div class="muted-note">संपर्क: ${esc(ws.contactNo)}</div>
          ${isAdminRole ? `<div class="sch-reg-stats">
            ${renderWorkshopStatsPillsHtml(ws.id, booked, attStats, isAdminRole, false)}
            <span class="sch-seat-rem-pill">उपलब्ध सीटें: <strong>${rem}/${ws.capacity}</strong></span>
          </div>` : ''}
        </div>
        <div>
          <button type="button" class="btn-register-pink" data-select-ws="${esc(ws.id)}" ${closed ? 'disabled' : ''}>
            ${closed ? 'सीट फुल / बंद' : 'प्रवेश निःशुल्क<br>रजिस्ट्रेशन करें →'}
          </button>
        </div>
      </div>
    `;
  }

  function classifyHelpCategory(typeStr) {
    const t = String(typeStr || '');
    if (/पासवर्ड|forgot|pin/i.test(t)) return 'forgot';
    if (/सुझाव|suggestion/i.test(t)) return 'suggestion';
    if (/अनुरोध|demo|request/i.test(t)) return 'request';
    return 'help';
  }

  function renderAdminDashInbox() {
    const box = $('adminDashInboxSection');
    if (!box) return;
    const isAdmin = !!(session && isAdminOrSuper(session.role) && hasPermission('view_help'));
    box.classList.toggle('hidden', !isAdmin);
    if (!isAdmin) {
      box.innerHTML = '';
      return;
    }

    const allMsgs = db.helpRequests || [];
    const pendingMsgs = allMsgs.filter(h => h.status !== 'Resolved');
    const resolvedMsgs = allMsgs.filter(h => h.status === 'Resolved');

    const cHelp = pendingMsgs.filter(h => classifyHelpCategory(h.type) === 'help').length;
    const cReq = pendingMsgs.filter(h => classifyHelpCategory(h.type) === 'request').length;
    const cSug = pendingMsgs.filter(h => classifyHelpCategory(h.type) === 'suggestion').length;
    const cForgot = pendingMsgs.filter(h => classifyHelpCategory(h.type) === 'forgot').length;

    box.innerHTML = `
      <div class="dash-circles-head">
        <span>🔔 सहायता, अनुरोध, सुझाव एवं पासवर्ड संदेश (क्लिक करके खोलें)</span>
        <span class="muted-note">कुल संदेश: <strong>${allMsgs.length}</strong> | लंबित: <strong>${pendingMsgs.length}</strong> | सॉल्व: <strong>${resolvedMsgs.length}</strong></span>
      </div>
      <div class="dash-circles-row">
        <button type="button" class="dash-circle-btn" data-jump-help-filter="pending" title="सभी लंबित संदेश देखें">
          <span class="dash-round-num c-red">${pendingMsgs.length}</span>
          <span class="dash-circle-lbl">लंबित कुल</span>
        </button>
        <button type="button" class="dash-circle-btn" data-jump-help-filter="help" title="सहायता संदेश देखें">
          <span class="dash-round-num c-blue">${cHelp}</span>
          <span class="dash-circle-lbl">सहायता</span>
        </button>
        <button type="button" class="dash-circle-btn" data-jump-help-filter="request" title="अनुरोध संदेश देखें">
          <span class="dash-round-num c-purple">${cReq}</span>
          <span class="dash-circle-lbl">अनुरोध</span>
        </button>
        <button type="button" class="dash-circle-btn" data-jump-help-filter="suggestion" title="सुझाव संदेश देखें">
          <span class="dash-round-num c-amber">${cSug}</span>
          <span class="dash-circle-lbl">सुझाव</span>
        </button>
        <button type="button" class="dash-circle-btn" data-jump-help-filter="forgot" title="पासवर्ड भूलने के संदेश देखें">
          <span class="dash-round-num c-pink">${cForgot}</span>
          <span class="dash-circle-lbl">फॉरगेट पासवर्ड</span>
        </button>
        <button type="button" class="dash-circle-btn" data-jump-help-filter="resolved" title="सॉल्व हो चुके संदेश देखें">
          <span class="dash-round-num c-green">${resolvedMsgs.length}</span>
          <span class="dash-circle-lbl">सॉल्व हुए</span>
        </button>
      </div>
    `;
  }

  function openPartyDetailModal(helpId) {
    const h = (db.helpRequests || []).find(x => x.id === helpId);
    if (!h) return;
    activePartyHelpId = h.id;

    const msgCard = $('pdMessageCard');
    const dbCard = $('pdDbDetailsCard');
    const party = findPartyByLookup(h.mobile) || findPartyByLookup(h.userId) || findPartyByLookup(h.email);

    if (msgCard) {
      msgCard.innerHTML = `
        <strong>📌 प्राप्त संदेश (${esc(h.id)} — ${esc(h.type)}):</strong>
        <span class="badge ${h.status === 'Resolved' ? 'badge-green' : 'badge-red'}" style="margin-left:6px;">${esc(h.status)}</span><br>
        <strong>प्रेषक:</strong> ${esc(h.name)} | <strong>मोबाइल:</strong> ${esc(h.mobile)} | <strong>शहर/पता:</strong> ${esc(h.city || '-')}<br>
        <strong>संदेश:</strong> ${esc(h.message)}<br>
        <span class="muted-note">दिनांक: ${esc(fmtDateIN(String(h.createdAt).slice(0, 10)))} (${esc(String(h.createdAt).slice(11, 16))}) · स्रोत: ${esc(h.channel || 'Portal')}</span>
      `;
    }

    if (dbCard) {
      if (party) {
        const ws = party.raw && party.raw.workshopId ? getWorkshopById(party.raw.workshopId) : null;
        const tb = (db.tokenBookings || []).filter(t => String(t.mobile || '').trim() === String(party.mobile || '').trim());
        dbCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <strong style="color:#1e40af;font-size:14px;">🗄️ पार्टी का पूरा डेटाबेस विवरण (${esc(party.kind)} · ${esc(party.id)})</strong>
            ${party.kind === 'Registration' ? statusBadge(party.raw) : '<span class="badge badge-blue">डीलर अकाउंट</span>'}
          </div>
          <div class="pd-grid">
            <div><strong>पूरा नाम:</strong> ${esc(party.name)}</div>
            <div><strong>मोबाइल नंबर:</strong> <code>${esc(party.mobile)}</code></div>
            <div><strong>शहर:</strong> ${esc(party.city || '-')}</div>
            <div><strong>पूरा पता:</strong> ${esc(party.address || '-')}</div>
            <div><strong>स्टूडियो / फर्म:</strong> ${esc(party.studio || '-')}</div>
            ${party.raw && party.raw.businessType ? `<div><strong>व्यवसाय टाइप:</strong> ${esc(party.raw.businessType)}</div>` : ''}
            <div><strong>यूज़र ID:</strong> <code>${esc(party.userId)}</code></div>
            <div><strong>पासवर्ड / PIN:</strong> <code style="background:#fef08a;padding:2px 6px;border-radius:4px;font-weight:800;">${esc(party.pin)}</code></div>
            <div><strong>ईमेल आईडी:</strong> ${party.email ? `<code>${esc(party.email)}</code>` : '<span style="color:#dc2626;font-weight:700;">दर्ज नहीं है</span>'}</div>
            <div><strong>वर्कशॉप / बैच:</strong> ${ws ? esc(ws.city + ' (' + fmtDateIN(ws.date) + ' · ' + ws.time + ')') : esc(party.kind === 'Dealer' ? 'डीलर पैनल' : '-')}</div>
            ${party.kind === 'Registration' && party.raw.purchased ? `<div><strong>सॉफ्टवेयर सेल:</strong> ${fmtMoney(party.raw.finalAmount)} · <code>${esc(party.raw.licenseKey || '-')}</code></div>` : ''}
            ${tb.length ? `<div><strong>टोकन बुकिंग:</strong> ${tb.length} बुकिंग (${fmtMoney(tb.reduce((s, x) => s + (Number(x.tokenAmount) || 0), 0))} प्राप्त)</div>` : ''}
          </div>
        `;
      } else {
        dbCard.innerHTML = `
          <strong style="color:#b91c1c;">ℹ️ यह मोबाइल/विवरण (${esc(h.mobile || '-')}) रजिस्ट्रेशन या डीलर डेटाबेस में अभी नहीं मिला (अपंजीकृत / नया संपर्क)।</strong><br>
          <span class="muted-note">संदेश में प्राप्त विवरण — नाम: ${esc(h.name)}, मोबाइल: ${esc(h.mobile)}, शहर: ${esc(h.city || '-')}, ईमेल: ${esc(h.email || 'दर्ज नहीं')}</span>
        `;
      }
    }

    const emailInp = $('pdEditEmailInput');
    if (emailInp) {
      emailInp.value = (party && party.email) || h.email || '';
    }
    const emailRow = $('pdEmailUpdateRow');
    if (emailRow) {
      emailRow.classList.toggle('hidden', !party);
    }

    const replyBox = $('pdReplyMessage');
    if (replyBox) {
      if (party && party.pin) {
        replyBox.value =
          `नमस्ते ${party.name} जी,\n` +
          `आपका AI POWER ALBUM पोर्टल लॉगिन विवरण:\n` +
          `User ID: ${party.userId}\n` +
          `पासवर्ड / PIN: ${party.pin}\n` +
          `सहायता हेतु संपर्क: ${db.settings.companySupportName}`;
      } else {
        replyBox.value = `नमस्ते ${h.name || ''} जी,\nआपके संदेश "${h.message}" के संबंध में ${db.settings.companySupportName} की ओर से संपर्क किया जा रहा है।`;
      }
    }

    $('partyDetailModal')?.classList.remove('hidden');
  }

  function buildMrpWingHtml(mrpVal) {
    return `
      <div class="mrp-wing-stage mrp-wing-mrp">
        <div class="mrp-cut-stamp">
          <div class="mrp-cut-badge">✦ OFFER STAR ★ MRP ✦</div>
          <div class="mrp-cut-lbl">MRP</div>
          <div class="mrp-cut-num">₹${mrpVal}</div>
        </div>
      </div>
    `;
  }

  function buildOfferWingHtml(badgeText, titleText, priceVal) {
    return `
      <div class="mrp-wing-stage mrp-wing-launch">
        <div class="launch-hero-stamp">
          <div class="stamp-star-bar">${badgeText}</div>
          <div class="launch-hero-lbl">${esc(titleText)}</div>
          <div class="launch-hero-amt">₹${priceVal}/-</div>
        </div>
      </div>
    `;
  }

  function buildMrpWithLaunchWingHtml(calc, showMrp, showLaunch) {
    const launchOn = !!showLaunch && calc.offer1Enabled !== false;
    const mrpVal = Math.round(calc.mrp);
    const launchVal = Math.round(calc.afterDisc);
    const discVal = Math.round(calc.discAmt);
    if (!showMrp && !launchOn) return '<div></div>';
    return `
      <div class="mrp-wing-stage mrp-wing-mrp">
        <div class="mrp-wing-stack">
          ${showMrp ? (launchOn ? `
          <div class="mrp-cut-stamp is-compact">
            <div class="mrp-cut-badge">✦ SOFTWARE MRP ✦</div>
            <div class="mrp-cut-lbl">MRP</div>
            <div class="mrp-cut-num">₹${mrpVal}</div>
          </div>` : `
          <div class="mrp-cut-stamp is-full-mrp">
            <div class="mrp-cut-badge">✦ SOFTWARE MRP ✦</div>
            <div class="mrp-cut-lbl">पूर्ण सॉफ्टवेयर कीमत</div>
            <div class="mrp-cut-num">₹${mrpVal}/-</div>
          </div>`) : ''}
          ${launchOn ? `
          <div class="mrp-launch-stamp">
            <div class="mrp-launch-badge">★ ऑफर 1: ${esc(calc.discountName || 'सॉफ्टवेयर लॉन्चिंग ऑफर')} ${calc.discPct}% ${esc(calc.discountBadge || 'लिमिटेड टाइम')} ★</div>
            <div class="mrp-launch-save-pill">छूट: ₹${discVal}</div>
            <div class="mrp-launch-price-line">
              <span class="mrp-launch-price-lbl">सॉफ्टवेयर लॉन्चिंग कीमत</span>
              <span class="mrp-launch-price-amt">₹${launchVal}/-</span>
            </div>
          </div>` : ''}
        </div>
      </div>
    `;
  }

  function buildWorkshopSpecialOfferSlideHtml(calc) {
    const mrpVal = Math.round(calc.mrp);
    const launchVal = Math.round(calc.afterDisc);
    const finalWsVal = Math.round(calc.offerEnabled ? calc.sheetNetWithOneBonus : calc.afterDisc);
    const totalSaving = Math.max(0, mrpVal - finalWsVal);
    const showMrp = hasPermission('dash_slide_mrp') && calc.mrpEnabled !== false;
    const showLaunch = hasPermission('dash_slide_launching') && calc.offer1Enabled !== false;
    const showWsOffer = hasPermission('dash_slide_ws_offer');
    if (!showMrp && !showLaunch && !showWsOffer) {
      return '<p class="muted-note" style="text-align:center;">यह सेक्शन वर्तमान रोल के लिए बंद है।</p>';
    }

    const bonusLines = [];
    if (calc.offerEarlyEnabled) {
      bonusLines.push(`<div><strong>ऑफर 3 — ${esc(calc.offerEarlyTitle)} (प्रथम ${calc.offerEarlyCount} सदस्य):</strong> ${esc(formatOfferRate(calc.offerEarlyType, calc.offerEarlyValue))} छूट</div>`);
    }
    if (calc.offerFirstBookEnabled) {
      bonusLines.push(`<div><strong>ऑफर 4 — ${esc(calc.offerFirstBookTitle)} (प्रथम ${calc.offerFirstBookCount} बुकिंग):</strong> ${esc(formatOfferRate(calc.offerFirstBookType, calc.offerFirstBookValue))} छूट</div>`);
    }
    const bonusRightText =
      calc.offerEarlyEnabled && calc.offerFirstBookEnabled && calc.earlyAmt !== calc.firstBookAmt
        ? `${calc.earlyAmt} Rs. / ${calc.firstBookAmt} Rs.`
        : `${calc.displayBonusAmt} Rs.`;

    const customBadges = showWsOffer
      ? Object.entries(db.workshopPricing || {})
        .map(([wsId, wp]) => {
          const ws = getWorkshopById(wsId);
          if (!ws || !isWsUpcoming(ws) || !isWorkshopAllowedByCategory(ws)) return '';
          const wc = getPricingCalc(wp);
          return `🎯 <strong>${esc(ws.city)} (${esc(fmtDateIN(ws.date))})</strong>: वर्कशॉप स्पेशल प्राइस <strong>${Math.round(wc.sheetNetWithOneBonus)} Rs.</strong>`;
        })
        .filter(Boolean)
      : [];

    if (showMrp && !showLaunch && !showWsOffer) {
      return `
        <div class="mrp-slide-trio is-mrp-only">
          ${buildMrpWithLaunchWingHtml(calc, true, false)}
        </div>
      `;
    }

    const rightWingHtml = showWsOffer
      ? buildOfferWingHtml(showMrp ? `★ कुल बचत ₹${totalSaving} ★` : '★ वर्कशॉप डे स्पेशल ★', 'वर्कशॉप डे स्पेशल प्राइस', finalWsVal)
      : showLaunch
        ? buildOfferWingHtml(`★ ${calc.discPct}% OFF · सीमित समय ★`, 'सॉफ्टवेयर लॉन्चिंग कीमत', launchVal)
        : buildOfferWingHtml('★ सॉफ्टवेयर MRP ★', 'पूर्ण सॉफ्टवेयर कीमत', mrpVal);

    return `
      <div class="mrp-slide-trio">
        ${buildMrpWithLaunchWingHtml(calc, showMrp, showLaunch)}

        <div class="ws-offer-special-card" style="width:100%;">
          <div class="ws-offer-card-head" style="text-align:center;">${showWsOffer ? '🎁 वर्कशॉप डे स्पेशल ऑफर' : '💰 सॉफ्टवेयर लॉन्चिंग ऑफर'}</div>
          ${showWsOffer ? (calc.offerEnabled ? `
            <div style="text-align:center;font-size:11px;font-weight:700;color:#475569;margin-bottom:5px;">वर्कशॉप डे ऑफर केवल उपस्थित सदस्यों हेतु</div>
            <div class="ws-offer-price-row">
              <span><strong>ऑफर - 02</strong> ${esc(calc.offerTitle)}${calc.offerExtraType === 'percent' ? ' (' + calc.offerExtraValue + '%)' : ''}:</span>
              <strong style="color:#b91c1c;">-${Math.round(calc.extraAmt)} Rs.</strong>
            </div>
            ${bonusLines.length ? `
              <div class="ws-offer-price-row" style="margin-top:4px;align-items:flex-start;">
                <div>
                  ${bonusLines.join('')}
                  <div class="ps-rule-box" style="margin-top:3px;">नियम: ऑफर 3 और ऑफर 4 में से केवल एक ही बोनस लागू होगा।</div>
                </div>
                <strong style="color:#b91c1c;white-space:nowrap;">-${esc(bonusRightText)}</strong>
              </div>
            ` : ''}
            ${calc.offer4Enabled && calc.offer4Title ? `<div class="ps-offer4-note" style="margin-top:4px;"><strong>ऑफर 5 (विशेष नोट):</strong> ${esc(calc.offer4Title)}</div>` : ''}
            ${calc.offer5Enabled && calc.offer5Amt > 0 ? `
              <div class="ws-offer-price-row" style="margin-top:3px;">
                <span><strong>ऑफर - 06</strong> ${esc(calc.offer5Title || 'स्पेशल छूट')}:</span>
                <strong style="color:#b91c1c;">-${Math.round(calc.offer5Amt)} Rs.</strong>
              </div>
            ` : ''}
            <div class="ws-offer-final-pill">
              <div class="ws-final-price-big">🏆 वर्कशॉप फाइनल प्राइस: ₹${finalWsVal} Rs.</div>
              ${showMrp ? `<div class="ws-total-saving-sub">✨ कुल बचत: ₹${totalSaving} Rs.</div>` : ''}
            </div>
          ` : '<p class="muted-note" style="text-align:center;">अभी वर्कशॉप डे स्पेशल ऑफर बंद है — सॉफ्टवेयर लॉन्चिंग ऑफर ₹' + launchVal + ' लागू।</p>') : `
            <div class="ws-offer-final-pill">
              <div class="ws-final-price-big">💰 सॉफ्टवेयर लॉन्चिंग कीमत: ₹${launchVal} Rs.</div>
              ${showMrp ? `<div class="ws-total-saving-sub">✨ कुल बचत: ₹${Math.round(calc.discAmt)} Rs. (${calc.discPct}% OFF)</div>` : ''}
            </div>
          `}
        </div>

        ${rightWingHtml}
      </div>
      ${customBadges.length ? `<div class="ws-custom-strip">${customBadges.join(' &nbsp;|&nbsp; ')}</div>` : ''}
    `;
  }

  function renderDashboardView() {
    syncDashCarouselVisibility();
    renderAdminDashInbox();
    const mainItem = getActiveItemsList()[0];
    const calc = getPricingCalc(mainItem && mainItem.pricing ? mainItem.pricing : db.pricing);
    if ($('dashSlideSpecialOfferBody')) $('dashSlideSpecialOfferBody').innerHTML = buildWorkshopSpecialOfferSlideHtml(calc);
    syncWsOfferBookBtnState();

    const container = $('dashCategorySections');
    if (!container) return;
    const enabledCats = (db.categories || [])
      .filter(c => c.enabled !== false)
      .slice()
      .sort((a, b) => (a.mode === 'Offline' ? 0 : 1) - (b.mode === 'Offline' ? 0 : 1));

    container.innerHTML = enabledCats
      .map(cat => {
        const isOff = isCategoryOffline(cat);
        const rows = sortedWorkshops(
          db.workshops.filter(w => {
            const wCat = getWorkshopCategory(w);
            return wCat && wCat.id === cat.id && isWsFutureOrToday(w) && isWorkshopAllowedByCategory(w);
          })
        );
        return `
          <div class="schedule-section mt-16">
            <div class="schedule-section-head">
              <h2 class="schedule-heading ${isOff ? 'blue-heading' : ''}">
                <span>${esc(cat.name)}</span>
                ${cat.typeLabel ? `<span class="badge ${isOff ? 'badge-pink' : 'badge-blue'}">${esc(cat.typeLabel)}</span>` : ''}
              </h2>
              <div class="upcoming-prog-center">
                <span>📅 आगामी प्रोग्राम</span>
                ${_cloudFs ? `<button type="button" class="btn btn-sm btn-outline-blue" style="margin-left:8px;padding:2px 9px;font-size:11.5px;" data-dash-cloud-pull="1" title="क्लाउड से ताज़ा संख्या लाएँ">🔄 ताज़ा सिंक</button>` : ''}
              </div>
            </div>
            <div class="schedule-rows-list">
              ${rows.length ? rows.map(renderScheduleRowHtml).join('') : '<p class="empty-cat-center">अभी इस कैटेगरी में कोई सक्रिय बैच उपलब्ध नहीं है।</p>'}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderSoftwareView() {
    const activeItems = getActiveItemsList();
    const itemSel = $('swPricingItemSelect');
    if (itemSel) {
      const prevItem = selectedSoftwareItemId || itemSel.value || activeItems[0].id;
      itemSel.innerHTML = activeItems
        .map(it => `<option value="${esc(it.id)}">${esc(it.name)}${it.code ? ' (' + esc(it.code) + ')' : ''}</option>`)
        .join('');
      selectedSoftwareItemId = activeItems.some(it => it.id === prevItem) ? prevItem : activeItems[0].id;
      itemSel.value = selectedSoftwareItemId;
    }
    const curItem = getItemById(selectedSoftwareItemId);
    selectedSoftwareItemId = curItem.id;

    const sel = $('swPricingWsSelect');
    let chosenWsId = sel ? sel.value || 'global' : 'global';
    if (sel) {
      const activeWs = sortedWorkshops(db.workshops).filter(w => isWorkshopAllowedByCategory(w) && isWsUpcoming(w));
      const optsHtml =
        '<option value="global">🌐 सामान्य / ग्लोबल सॉफ्टवेयर प्राइस</option>' +
        activeWs
          .map(w => {
            const hasCustom = !!(curItem && curItem.workshopPricing && curItem.workshopPricing[w.id]);
            return `<option value="${esc(w.id)}">${esc(w.city)} (${esc(fmtDateIN(w.date))}) — ${esc(w.title)}${hasCustom ? ' [स्पेशल ऑफर]' : ''}</option>`;
          })
          .join('');
      sel.innerHTML = optsHtml;
      if (chosenWsId !== 'global' && activeWs.some(w => w.id === chosenWsId)) {
        sel.value = chosenWsId;
      } else {
        chosenWsId = 'global';
        sel.value = 'global';
      }
    }
    const calc = getPricingCalc(getPricingSourceForWs(chosenWsId, curItem.id));
    if ($('swOfferBadge')) {
      const isCustom = chosenWsId !== 'global' && !!(curItem && curItem.workshopPricing && curItem.workshopPricing[chosenWsId]);
      $('swOfferBadge').textContent = isCustom
        ? '🎯 कस्टम वर्कशॉप ऑफर सक्रिय'
        : calc.offerEnabled
          ? calc.offerTitle + ' सक्रिय'
          : calc.offer1Enabled
            ? calc.discountName + ' सक्रिय'
            : 'पूर्ण MRP लागू';
    }
    if ($('swPricingCard')) {
      const hasAnyVisiblePrice = getActiveItemsList().some(it => {
        const c = getPricingCalc(getPricingSourceForWs('global', it.id));
        return (
          (hasPermission('dash_slide_mrp') && c.mrpEnabled !== false) ||
          (hasPermission('dash_slide_launching') && c.offer1Enabled !== false) ||
          hasPermission('dash_slide_ws_offer')
        );
      });
      $('swPricingCard').classList.toggle('hidden', !hasAnyVisiblePrice);
    }
    if ($('swMainModulesCard')) {
      $('swMainModulesCard').classList.toggle('hidden', !hasPermission('dash_slide_features'));
    }

    const dlrBox = $('swDealerMyPriceBox');
    if (dlrBox) {
      if (isDealerPartnerSession()) {
        const eff = getEffectiveDealerPrice(curItem.id, session.id);
        dlrBox.classList.remove('hidden');
        dlrBox.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <strong style="color:#166534;">🤝 आपका डीलर प्राइस (${esc(curItem.name)}):</strong>
              <span class="badge ${eff.isCustom ? 'badge-amber' : 'badge-green'}" style="margin-left:6px;">${eff.isCustom ? '⭐ स्पेशल डीलर रेट' : 'कॉमन डीलर रेट'}</span>
              ${eff.note ? `<div class="muted-note">${esc(eff.note)}</div>` : ''}
            </div>
            <strong style="font-size:20px;color:#15803d;">${fmtMoney(eff.price)}</strong>
          </div>
        `;
      } else {
        dlrBox.classList.add('hidden');
        dlrBox.innerHTML = '';
      }
    }

    if ($('swPricingBody')) $('swPricingBody').innerHTML = buildPricingHtml(calc);

    const cmpBox = $('swMultiItemCompareBox');
    if (cmpBox) {
      if (activeItems.length > 1) {
        cmpBox.classList.remove('hidden');
        cmpBox.innerHTML = `
          <h4 style="margin:0 0 8px;color:#113b94;">📦 सभी उपलब्ध आइटम्स / मॉडल्स की कीमत (${activeItems.length})</h4>
          <div class="sw-multi-item-grid">
            ${activeItems.map(it => {
          const ic = getPricingCalc(getPricingSourceForWs(chosenWsId, it.id));
          const isSel = it.id === curItem.id;
          const dlrInfo = isDealerPartnerSession() ? getEffectiveDealerPrice(it.id, session.id) : null;
          return `
                <div class="sw-item-mini-card ${isSel ? 'is-selected' : ''}">
                  <div style="font-weight:800;color:#113b94;">${esc(it.name)}</div>
                  ${it.code ? `<div class="muted-note">${esc(it.code)}</div>` : ''}
                  <div style="margin-top:6px;font-size:13px;">
                    ${ic.mrpEnabled !== false ? `MRP: <strong>${fmtMoney(ic.mrp)}</strong><br>` : ''}
                    स्टैंडर्ड/लॉन्चिंग: <strong>${fmtMoney(ic.afterDisc)}</strong><br>
                    वर्कशॉप स्पेशल: <strong style="color:#15803d;">${fmtMoney(ic.offerEnabled ? ic.sheetNetWithOneBonus : ic.afterDisc)}</strong>
                    ${dlrInfo ? `<br>आपका डीलर रेट: <strong style="color:#b45309;">${fmtMoney(dlrInfo.price)}</strong>` : ''}
                  </div>
                  <button type="button" class="btn btn-sm ${isSel ? 'btn-primary' : 'btn-outline-blue'} mt-8" data-pick-sw-item="${esc(it.id)}">${isSel ? '✔ चयनित' : 'विवरण देखें'}</button>
                </div>
              `;
        }).join('')}
          </div>
        `;
      } else {
        cmpBox.classList.add('hidden');
        cmpBox.innerHTML = '';
      }
    }
  }

  /* ==========================================================================
     WORKSHOPS STRIP LIST (#view-workshops - Date-Sorted Full-Width Rows)
     ========================================================================== */
  function renderWorkshopsView() {
    const isPublicOrUser = !session || session.role === 'End User';
    const filterControls = $('wsViewFilterControls');
    if (filterControls) filterControls.classList.toggle('hidden', isPublicOrUser);

    if ($('wsViewHeading')) {
      $('wsViewHeading').textContent = isPublicOrUser
        ? 'आगामी वर्कशॉप'
        : 'वर्कशॉप व मास्टर क्लास (दिनांक के अनुसार सूची)';
    }
    if ($('wsViewSubtext')) {
      $('wsViewSubtext').innerHTML = isPublicOrUser
        ? 'नीचे आगामी वर्कशॉप दिए गए हैं — किसी भी आगामी बैच पर क्लिक करके निःशुल्क रजिस्ट्रेशन करें।'
        : 'नीचे आगामी एवं पूर्ण हो चुके <strong>वर्कशॉप</strong> और <strong>मास्टर क्लास</strong> दिए गए हैं — किसी भी आगामी बैच पर क्लिक करके रजिस्ट्रेशन करें।';
    }

    const catAllowedAll = sortedWorkshops(db.workshops).filter(w => isWorkshopAllowedByCategory(w));
    const upcomingWs = catAllowedAll.filter(w => isWsFutureOrToday(w));
    const pastWs = catAllowedAll.filter(w => !isWsFutureOrToday(w)).slice().reverse();

    let list = upcomingWs;

    if (!isPublicOrUser) {
      const enabledCats = (db.categories || [])
        .filter(c => c.enabled !== false)
        .slice()
        .sort((a, b) => (a.mode === 'Offline' ? 0 : 1) - (b.mode === 'Offline' ? 0 : 1));
      const pillsWrap = $('wsCategoryFilterPills');
      if (pillsWrap) {
        if (wsListFilter !== 'all' && !enabledCats.some(c => c.id === wsListFilter)) {
          wsListFilter = 'all';
        }
        pillsWrap.innerHTML =
          `<button class="pill-btn ${wsListFilter === 'all' ? 'active' : ''}" data-ws-filter="all" type="button">सभी</button>` +
          enabledCats
            .map(
              c =>
                `<button class="pill-btn ${wsListFilter === c.id ? 'active' : ''}" data-ws-filter="${esc(c.id)}" type="button">${esc(c.name)}${c.typeLabel ? ' (' + esc(c.typeLabel) + ')' : ''}</button>`
            )
            .join('');
      }

      if ($('wsCountUpcoming')) $('wsCountUpcoming').textContent = upcomingWs.length;
      if ($('wsCountPast')) $('wsCountPast').textContent = pastWs.length;
      if ($('wsCountAll')) $('wsCountAll').textContent = catAllowedAll.length;
      document.querySelectorAll('#wsTimelineFilterPills [data-ws-timeline]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-ws-timeline') === wsTimelineFilter);
      });

      const allowedWorkshops =
        wsTimelineFilter === 'past'
          ? pastWs
          : wsTimelineFilter === 'all'
            ? upcomingWs.concat(pastWs)
            : upcomingWs;

      const citySel = $('wsCityFilter');
      const cities = Array.from(new Set(allowedWorkshops.map(w => w.city).filter(Boolean)));
      if (citySel) {
        const prev = citySel.value || 'all';
        citySel.innerHTML =
          '<option value="all">सभी शहर</option>' +
          cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
        if (cities.includes(prev) || prev === 'all') citySel.value = prev;
      }

      const orgSel = $('wsOrganizerFilter');
      if (orgSel) {
        const prevOrg = orgSel.value || 'all';
        const dealerOpts = (db.dealers || []).map(d => `<option value="dealer:${esc(d.id)}">डीलर: ${esc(d.name)}</option>`).join('');
        orgSel.innerHTML =
          '<option value="all">सभी आयोजक (डेवलपर व डीलर)</option>' +
          '<option value="Developer">डेवलपर द्वारा (सिंगल)</option>' +
          '<option value="Dealer">सभी डीलर द्वारा</option>' +
          dealerOpts;
        if (Array.from(orgSel.options).some(o => o.value === prevOrg)) orgSel.value = prevOrg;
      }
      const chosenOrg = orgSel ? orgSel.value : 'all';
      const chosenCity = citySel ? citySel.value : 'all';
      list = allowedWorkshops;
      if (wsListFilter !== 'all') {
        list = list.filter(w => {
          const wCat = getWorkshopCategory(w);
          return wCat && wCat.id === wsListFilter;
        });
      }
      if (chosenOrg === 'Developer' || chosenOrg === 'Dealer') {
        list = list.filter(w => w.organizerType === chosenOrg);
      } else if (chosenOrg.startsWith('dealer:')) {
        const dId = chosenOrg.slice(7);
        list = list.filter(w => w.organizerType === 'Dealer' && w.organizerDealerId === dId);
      }
      if (chosenCity !== 'all') list = list.filter(w => w.city === chosenCity);
    }

    const wrap = $('workshopsGrid');
    if (!wrap) return;
    if (!list.length) {
      wrap.innerHTML = isPublicOrUser
        ? '<div class="theme-card"><p class="muted-note">अभी कोई आगामी वर्कशॉप उपलब्ध नहीं है।</p></div>'
        : wsTimelineFilter === 'past'
          ? '<div class="theme-card"><p class="muted-note">चयनित फिल्टर में कोई पूर्ण या पुराना वर्कशॉप / मास्टर क्लास उपलब्ध नहीं है।</p></div>'
          : '<div class="theme-card"><p class="muted-note">चयनित फिल्टर में कोई आगामी वर्कशॉप या मास्टर क्लास उपलब्ध नहीं है।</p></div>';
      return;
    }

    const isAdminSess = canViewLiveWorkshopStats();
    const visitStatsWs = isAdminSess ? getMemberVisitStatsMap() : null;
    wrap.innerHTML = list
      .map(ws => {
        const isOffline = isCategoryOffline(ws);
        const booked = getBookedCount(ws.id);
        const rem = Math.max(0, (Number(ws.capacity) || 0) - booked);
        const stMeta = getWorkshopStatusMeta(ws);
        const isPast = !isWsUpcoming(ws);
        const closed = isPast || !isWsOpen(ws) || rem <= 0;
        const badgeCls = isOffline ? 'badge-pink' : 'badge-blue';
        const customPriceObj = db.workshopPricing && db.workshopPricing[ws.id];
        const wsCalc = customPriceObj ? getPricingCalc(customPriceObj) : null;
        const attStats = isAdminSess
          ? getAdminWorkshopAttendanceStats(ws.id, visitStatsWs)
          : { presentCnt: (db.registrations || []).filter(r => r.workshopId === ws.id && r.status === 'Attended').length, repeatRegCnt: 0, repeatAttCnt: 0 };
        const attendedCnt = attStats.presentCnt;
        return `
          <div class="ws-strip-row ${isOffline ? 'is-offline' : ''}">
            <div class="ws-strip-date">
              <div>${esc(getHindiDayName(ws.date))} · ${esc(fmtDateIN(ws.date))}</div>
              <div class="muted-note">${esc(ws.time)} (${esc(ws.duration || '-')})</div>
            </div>
            <div class="ws-strip-city">
              <div><span class="badge ${badgeCls}">${esc(modeHindi(ws))}</span></div>
              <div style="margin-top:4px;">${esc(ws.city)}</div>
            </div>
            <div class="ws-strip-details">
              <div><strong>${esc(ws.title)}</strong></div>
              <div class="muted-note">स्थान: ${esc(ws.venue)}</div>
              <div class="muted-note">आयोजक (${esc(orgHindi(ws.organizerType))}): <strong>${esc(ws.organizerName)}</strong> · संपर्क: ${esc(ws.contactNo)}</div>
              ${wsCalc ? `<div style="margin-top:4px;"><span class="badge badge-green">💰 स्पेशल वर्कशॉप प्राइस: ${fmtMoney(wsCalc.sheetNetWithOneBonus)}${wsCalc.mrpEnabled !== false ? ` (MRP ${fmtMoney(wsCalc.mrp)})` : ''}</span></div>` : ''}
            </div>
            <div class="ws-strip-seats">
              ${isPast
            ? `${isAdminSess ? `<div>कुल रजिस्ट्रेशन: <strong>${booked}</strong> · उपस्थित: <strong>${attendedCnt}</strong></div>` : ''}
                   <div><span class="badge ${stMeta.badgeCls}">${esc(stMeta.label)}</span></div>`
            : `${renderWorkshopStatsPillsHtml(ws.id, booked, attStats, isAdminSess, true)}
                   ${isAdminSess ? `<div>सीट उपलब्ध: <strong>${rem} / ${ws.capacity}</strong></div>` : ''}
                   <div class="muted-note">${isWsOpen(ws) ? (rem > 0 ? 'खुला (निःशुल्क)' : 'सीट फुल') : esc(stMeta.label)}</div>`
          }
            </div>
            <div>
              <button type="button" class="btn ${closed ? 'btn-outline-blue' : 'btn-primary'} btn-block" data-select-ws="${esc(ws.id)}" ${closed ? 'disabled' : ''}>
                ${isPast ? '✔ कार्यक्रम पूर्ण / समाप्त' : closed ? 'सीट उपलब्ध नहीं' : 'निःशुल्क रजिस्ट्रेशन →'}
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
  const STATE_SHORT_CODES = {
    CHHATTISGARH: 'CG',
    'MADHYA PRADESH': 'MP',
    MAHARASHTRA: 'MH',
    ODISHA: 'OD',
    ORISSA: 'OD',
    JHARKHAND: 'JH',
    'UTTAR PRADESH': 'UP',
    BIHAR: 'BR',
    DELHI: 'DL',
    RAJASTHAN: 'RJ',
    GUJARAT: 'GJ',
    'WEST BENGAL': 'WB',
    HARYANA: 'HR',
    PUNJAB: 'PB',
    UTTARAKHAND: 'UK',
    'HIMACHAL PRADESH': 'HP',
    TELANGANA: 'TG',
    'ANDHRA PRADESH': 'AP',
    KARNATAKA: 'KA',
    'TAMIL NADU': 'TN',
    KERALA: 'KL',
    ASSAM: 'AS',
    GOA: 'GA'
  };

  /** Return short state code (e.g. CHHATTISGARH -> CG) while preserving user-typed short/custom values. */
  function formatPartyStateShort(rawState) {
    const s = String(rawState || '').trim().toUpperCase();
    if (!s) return '';
    return STATE_SHORT_CODES[s] || s;
  }

  const DEFAULT_PARTY_SOURCES = [];

  const PARTY_SOURCE_DEFS = {
    'WORKSHOP REGISTRATION': { label: 'WORKSHOP REGISTRATION', short: 'WORKSHOP REG', style: 'background:#dbeafe;color:#1e40af;' }
  };

  /** Normalize party data source while migrating legacy 'Registration' to 'WORKSHOP REGISTRATION'. */
  function normalizePartyDataSource(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (PARTY_SOURCE_DEFS[s]) return s;
    const low = s.toLowerCase();
    if (low === 'reg' || low === 'registration' || low === 'workshop registration' || low === 'वर्कशॉप रजिस्ट्रेशन') {
      return 'WORKSHOP REGISTRATION';
    }
    return s;
  }

  /** Return all distinct Data Source master entries (saved in Data Source Master + used on parties). */
  function getPartySourcesMasterList(targetDb) {
    const src = targetDb || db || {};
    const out = [];
    const seen = new Set();
    const pushUniq = v => {
      const val = normalizePartyDataSource(v);
      const low = val.toLowerCase();
      if (!val || seen.has(low)) return;
      seen.add(low);
      out.push(val);
    };
    (Array.isArray(src.partySources) ? src.partySources : []).forEach(pushUniq);
    (Array.isArray(src.members) ? src.members : []).forEach(m => {
      if (m && m.dataSource) pushUniq(m.dataSource);
    });
    return out;
  }

  /** Save a Data Source into db.partySources master list and mark pending cloud sync. */
  function registerPartySourceMaster(raw, targetDb) {
    const t = targetDb || db;
    const clean = normalizePartyDataSource(raw);
    if (!clean) return '';
    if (!t) return clean;
    if (!Array.isArray(t.partySources)) t.partySources = [];
    if (!t.partySources.some(s => String(s || '').trim().toLowerCase() === clean.toLowerCase())) {
      t.partySources.push(clean);
      t.settings = t.settings || {};
      t.settings.partySourcesPendingSync = true;
    }
    return clean;
  }

  /** Return badge label and inline style for a party data source. */
  function getPartySourceMeta(raw) {
    const key = normalizePartyDataSource(raw);
    if (!key) return { key: '', label: '-', short: '-', style: 'background:#f1f5f9;color:#64748b;' };
    if (PARTY_SOURCE_DEFS[key]) return Object.assign({ key }, PARTY_SOURCE_DEFS[key]);
    const low = key.toLowerCase();
    if (/whatsapp|wa|ग्रुप|group/i.test(low)) {
      return { key, label: key, short: key, style: 'background:#dcfce7;color:#166534;' };
    }
    if (/sangh|association|union|संघ/i.test(low)) {
      return { key, label: key, short: key, style: 'background:#fef3c7;color:#92400e;' };
    }
    return { key, label: key, short: key, style: 'background:#e0f2fe;color:#0369a1;' };
  }

  /** Populate Party Master, Excel Import, and Party Filter Data Source selects from Data Source Master. */
  function syncPartySourceDatalists() {
    const list = getPartySourcesMasterList(db);
    const fillSourceSelect = (sel, emptyPlaceholder) => {
      if (!sel) return;
      const prev = sel.value || '';
      const hasPrev = prev && list.some(s => s.toLowerCase() === prev.toLowerCase());
      const firstLabel = list.length ? emptyPlaceholder : '-- पहले डेटा सोर्स मास्टर में जोड़ें --';
      sel.innerHTML = `<option value="">${firstLabel}</option>` +
        list.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
      if (hasPrev) {
        const matched = list.find(s => s.toLowerCase() === prev.toLowerCase());
        sel.value = matched || '';
      }
    };
    fillSourceSelect($('memDataSource'), '-- डेटा सोर्स चुनें --');
    fillSourceSelect($('partyImpSourceType'), '-- डेटा सोर्स चुनें --');
    fillSourceSelect($('cmDataSource'), '-- डेटा सोर्स चुनें (ऐच्छिक) --');

    const fSel = $('memberFilterSource');
    if (fSel) {
      const prev = fSel.value || 'all';
      const cntBySrc = {};
      (Array.isArray(db.members) ? db.members : []).forEach(m => {
        const k = normalizePartyDataSource(m && m.dataSource).toLowerCase();
        if (k) cntBySrc[k] = (cntBySrc[k] || 0) + 1;
      });
      fSel.innerHTML = '<option value="all">डेटा सोर्स (सभी)</option>' +
        list.map(s => `<option value="${esc(s)}">${esc(s)} (${cntBySrc[s.toLowerCase()] || 0})</option>`).join('');
      if (Array.from(fSel.options).some(o => o.value === prev)) fSel.value = prev;
    }
  }

  /** Deduplicate db.members by normalized 10-digit mobile so compiled count never exceeds unique mobiles. */
  function deduplicateMembersList(targetDb) {
    const src = targetDb || db;
    if (!src || !Array.isArray(src.members)) return 0;
    const byKey = {};
    const order = [];
    const pickStr = (a, b) => (String(a || '').trim() ? a : (b || ''));
    const resolveCatMerge = (pri, base) => {
      const priCat = normalizeCustomerCategory(pri.customerCategory, !!pri.isRegularClient);
      const baseCat = normalizeCustomerCategory(base.customerCategory, !!base.isRegularClient);
      const priHasExplicit = !!String(pri.customerCategory || '').trim();
      const baseHasExplicit = !!String(base.customerCategory || '').trim();
      if (priHasExplicit && baseHasExplicit) {
        return String(pri.updatedAt || '') >= String(base.updatedAt || '') ? priCat : baseCat;
      }
      if (priCat !== 'unknown') return priCat;
      if (baseCat !== 'unknown') return baseCat;
      return 'unknown';
    };

    src.members.forEach(raw => {
      if (!raw) return;
      const mob = String(raw.mobile || '').replace(/\D/g, '').slice(-10);
      const key = mob.length === 10 ? mob : ('ID:' + String(raw.id || ''));
      if (!key || key === 'ID:') return;

      const canonicalId = mob.length === 10 ? ('MBR-' + mob) : String(raw.id);
      const curSrc = raw.dataSource ? normalizePartyDataSource(raw.dataSource) : '';
      const existing = byKey[key];

      if (!existing) {
        const clone = Object.assign({}, raw);
        if (mob.length === 10) {
          clone.mobile = mob;
          if (!clone.userId) clone.userId = mob;
        }
        if (curSrc) clone.dataSource = curSrc;
        byKey[key] = clone;
        order.push(key);
      } else {
        const preferIncomingId = String(raw.id || '') === canonicalId && String(existing.id || '') !== canonicalId;
        const base = preferIncomingId ? existing : raw;
        const pri = preferIncomingId ? raw : existing;
        const merged = Object.assign({}, base, pri, {
          id: (String(raw.id || '') === canonicalId || String(existing.id || '') === canonicalId) ? canonicalId : existing.id,
          name: pickStr(pri.name, base.name),
          studio: pickStr(pri.studio, base.studio),
          address: pickStr(pri.address, base.address),
          clientCity: pickStr(pri.clientCity, base.clientCity),
          state: pickStr(pri.state, base.state),
          email: pickStr(pri.email, base.email),
          pin: /^\d{4}$/.test(String(pri.pin || '')) ? pri.pin : (/^\d{4}$/.test(String(base.pin || '')) ? base.pin : ''),
          businessType: pickStr(pri.businessType, base.businessType),
          businessTypes: (Array.isArray(pri.businessTypes) && pri.businessTypes.length) ? pri.businessTypes : (Array.isArray(base.businessTypes) ? base.businessTypes : []),
          dealerId: pickStr(pri.dealerId, base.dealerId),
          note: pickStr(pri.note, base.note),
          dataSource: pickStr(pri.dataSource ? normalizePartyDataSource(pri.dataSource) : '', base.dataSource ? normalizePartyDataSource(base.dataSource) : ''),
          sourceDetail: pickStr(pri.sourceDetail, base.sourceDetail),
          customerCategory: resolveCatMerge(pri, base),
          isRegularClient: resolveCatMerge(pri, base) === 'regular',
          status: pri.status || base.status || 'Active',
          joinedDate: (existing.joinedDate && raw.joinedDate) ? (existing.joinedDate <= raw.joinedDate ? existing.joinedDate : raw.joinedDate) : pickStr(existing.joinedDate, raw.joinedDate),
          createdAt: (existing.createdAt && raw.createdAt) ? (existing.createdAt <= raw.createdAt ? existing.createdAt : raw.createdAt) : pickStr(existing.createdAt, raw.createdAt),
          updatedAt: (existing.updatedAt || '') >= (raw.updatedAt || '') ? existing.updatedAt : raw.updatedAt
        });
        byKey[key] = merged;
      }
    });

    const beforeLen = src.members.length;
    src.members = order.map(k => byKey[k]);
    return Math.max(0, beforeLen - src.members.length);
  }

  function syncMembersFromRegistrations(targetDb, upsertMissing) {
    const src = targetDb || db;
    if (!src) return;
    if (!Array.isArray(src.members)) src.members = [];
    deduplicateMembersList(src);
    const byMob = {};
    src.members.forEach(m => {
      const k = String(m.mobile || '').replace(/\D/g, '').slice(-10) || String(m.id || '');
      if (k) byMob[k] = m;
    });

    (src.registrations || []).forEach(r => {
      const mob = String(r.mobile || '').replace(/\D/g, '').slice(-10);
      const key = mob.length === 10 ? mob : '';
      if (!key) return;
      const ws = (src.workshops || []).find(w => w.id === r.workshopId);
      const stGuess = r.state ? String(r.state).trim().toUpperCase() : extractStateFromRecord(r, ws);
      const regSrc = normalizePartyDataSource(r.dataSource || 'WORKSHOP REGISTRATION');
      const regSrcDet = String(r.sourceDetail || r.workshopId || 'Direct').trim();
      const existing = byMob[key];
      if (!existing) {
        if (!upsertMissing) return;
        const mbrId = key.length === 10 && !src.members.some(x => x.id === 'MBR-' + key)
          ? ('MBR-' + key)
          : nextId('MBR', src.members);
        const created = {
          id: mbrId,
          name: String(r.name || '').trim() || 'Member',
          mobile: mob,
          userId: r.userId || mob,
          pin: r.pin || gen4DigitPin(),
          studio: String(r.studio || '').trim(),
          address: String(r.address || '').trim(),
          clientCity: String(r.clientCity || r.city || '').trim(),
          state: stGuess || 'CHHATTISGARH',
          email: String(r.email || '').trim(),
          businessType: String(r.businessType || '').trim(),
          businessTypes: Array.isArray(r.businessTypes) ? r.businessTypes.slice() : [],
          businessOther: String(r.businessOther || '').trim(),
          dealerId: String(r.dealerId || '').trim(),
          dataSource: regSrc,
          sourceDetail: regSrcDet,
          customerCategory: normalizeCustomerCategory(r.customerCategory, !!r.isRegularClient),
          isRegularClient: normalizeCustomerCategory(r.customerCategory, !!r.isRegularClient) === 'regular',
          status: 'Active',
          note: String(r.note || '').trim(),
          joinedDate: normalizeExcelDate(r.regDate || r.createdAt || r.date) || getTodayIsoLocal(),
          createdAt: r.createdAt || new Date().toISOString()
        };
        src.members.push(created);
        byMob[key] = created;
      } else {
        if (!existing.studio && r.studio) existing.studio = String(r.studio).trim();
        if (!existing.address && r.address) existing.address = String(r.address).trim();
        if (!existing.clientCity && (r.clientCity || r.city)) existing.clientCity = String(r.clientCity || r.city).trim();
        if (!existing.state && stGuess) existing.state = stGuess;
        if (!existing.email && r.email) existing.email = String(r.email).trim();
        if (!existing.businessType && r.businessType) existing.businessType = String(r.businessType).trim();
        if (!existing.dealerId && r.dealerId) existing.dealerId = String(r.dealerId).trim();
        if (!existing.pin && r.pin) existing.pin = String(r.pin);
        if (!existing.dataSource || /^reg(istration)?$/i.test(String(existing.dataSource || '').trim())) existing.dataSource = regSrc;
        if (r.customerCategory && !existing.customerCategory) {
          existing.customerCategory = normalizeCustomerCategory(r.customerCategory, !!r.isRegularClient);
        }
        if (r.isRegularClient && !existing.isRegularClient && existing.customerCategory !== 'irregular') {
          existing.isRegularClient = true;
          existing.customerCategory = 'regular';
        }
        if (!existing.sourceDetail || existing.sourceDetail === 'Direct / Online' || /\(\d{2}\/\d{2}\/\d{4}\)$/.test(existing.sourceDetail)) {
          existing.sourceDetail = regSrcDet;
        }
      }
    });
    deduplicateMembersList(src);
  }

  function findRegByMobile(mobile) {
    const clean = String(mobile || '').trim();
    if (!clean) return null;
    const reg = db.registrations.find(r => String(r.mobile || '').trim() === clean);
    if (reg) return reg;
    return (db.members || []).find(m => String(m.mobile || '').trim() === clean) || null;
  }

  function findRegByMobileAndWorkshop(mobile, workshopId) {
    const clean = String(mobile || '').trim();
    const wid = String(workshopId || '').trim();
    if (!clean || !wid) return null;
    return (db.registrations || []).find(
      r => String(r.mobile || '').trim() === clean && String(r.workshopId || '').trim() === wid
    ) || null;
  }

  function getMemberVisitStatsMap() {
    const byKey = {};
    (db.registrations || []).forEach(r => {
      const k = getMemberKeyForReg(r);
      if (!byKey[k]) byKey[k] = [];
      byKey[k].push(r);
    });
    const countByKey = {};
    const indexByRegId = {};
    Object.keys(byKey).forEach(k => {
      const sorted = byKey[k].slice().sort((a, b) => {
        const da = normalizeExcelDate(a.date || a.regDate || a.createdAt) || '9999-12-31';
        const dbd = normalizeExcelDate(b.date || b.regDate || b.createdAt) || '9999-12-31';
        return da.localeCompare(dbd) || String(a.id || '').localeCompare(String(b.id || ''));
      });
      countByKey[k] = sorted.length;
      sorted.forEach((r, idx) => {
        indexByRegId[r.id] = idx + 1;
      });
    });
    return { countByKey, indexByRegId };
  }

  function findPartyByLookup(query) {
    const raw = String(query || '').trim();
    const q = raw.toLowerCase();
    const digits = raw.replace(/\D/g, '');
    if (!q && !digits) return null;

    const dlr = (db.dealers || []).find(
      d =>
        (digits && String(d.mobile || '').trim() === digits) ||
        String(d.userId || '').toLowerCase() === q ||
        String(d.email || '').toLowerCase() === q
    );
    if (dlr) {
      return {
        kind: 'Dealer',
        id: dlr.id,
        name: dlr.name || '',
        mobile: dlr.mobile || '',
        city: dlr.city || '',
        studio: 'डीलर / फर्म (' + (dlr.city || '') + ')',
        email: dlr.email || '',
        userId: dlr.userId || '',
        pin: dlr.password || '',
        raw: dlr
      };
    }

    const reg = (db.registrations || []).find(
      r =>
        (digits && String(r.mobile || '').trim() === digits) ||
        String(r.userId || '').toLowerCase() === q ||
        String(r.email || '').toLowerCase() === q
    ) || (db.members || []).find(
      m =>
        (digits && String(m.mobile || '').trim() === digits) ||
        String(m.userId || '').toLowerCase() === q ||
        String(m.email || '').toLowerCase() === q
    );
    if (reg) {
      return {
        kind: 'Registration',
        id: reg.id,
        name: reg.name || '',
        mobile: reg.mobile || '',
        city: reg.clientCity || reg.city || '',
        address: reg.address || '',
        studio: reg.studio || '',
        email: reg.email || '',
        userId: reg.userId || reg.mobile || '',
        pin: reg.pin || '',
        raw: reg
      };
    }
    return null;
  }

  function logSupportOrForgotMessage(payload) {
    if (!Array.isArray(db.helpRequests)) db.helpRequests = [];
    const rec = {
      id: nextId('HLP', db.helpRequests),
      name: String(payload.name || 'अज्ञात यूज़र').trim(),
      mobile: String(payload.mobile || '-').trim(),
      type: String(payload.type || 'पासवर्ड सहायता (Forgot PIN)').trim(),
      city: String(payload.city || '-').trim(),
      email: String(payload.email || '').trim(),
      userId: String(payload.userId || '').trim(),
      message: String(payload.message || '').trim(),
      channel: String(payload.channel || 'Portal').trim(),
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    db.helpRequests.push(rec);
    saveDB();
    if (currentView === 'dashboard') renderAdminDashInbox();
    if (currentView === 'help') renderHelpView();
    return rec;
  }

  function maskEmail(em) {
    const s = String(em || '').trim();
    const parts = s.split('@');
    if (parts.length !== 2) return s;
    const local = parts[0];
    const shown = local.length > 2 ? local.slice(0, 2) + '***' : local.slice(0, 1) + '***';
    return shown + '@' + parts[1];
  }

  function openDupMobileModal(mobile) {
    if ($('dupMobileNumText')) $('dupMobileNumText').textContent = mobile;
    const resBox = $('dupForgotResultBox');
    if (resBox) {
      resBox.className = 'hidden mt-12';
      resBox.innerHTML = '';
    }
    $('dupMobilePopupModal')?.classList.remove('hidden');
  }

  function prefillRepeatMemberForm(prev) {
    if (!prev) return;
    if ($('regName') && !($('regName').value || '').trim()) $('regName').value = prev.name || '';
    if ($('regStudio') && !($('regStudio').value || '').trim()) $('regStudio').value = prev.studio || '';
    if ($('regAddress') && !($('regAddress').value || '').trim()) $('regAddress').value = prev.address || '';
    if ($('regClientCity') && !($('regClientCity').value || '').trim()) $('regClientCity').value = prev.clientCity || prev.city || '';
    if ($('regClientState') && !$('regClientState').value) {
      const st = prev.state || extractStateFromRecord(prev, getWorkshopById(prev.workshopId));
      if (st && Array.from($('regClientState').options).some(o => o.value === st)) {
        $('regClientState').value = st;
      }
    }
    if ($('regEmail') && !($('regEmail').value || '').trim()) $('regEmail').value = prev.email || '';
    if ($('regAutoPinPreview') && prev.pin) $('regAutoPinPreview').value = prev.pin;
    if (Array.isArray(prev.businessTypes) && prev.businessTypes.length) {
      const anyChecked = document.querySelector('.reg-biz-chk:checked');
      if (!anyChecked) {
        document.querySelectorAll('.reg-biz-chk').forEach(chk => {
          if (prev.businessTypes.some(bt => bt === chk.value || (chk.value === 'Other' && bt.startsWith('Other')))) {
            chk.checked = true;
          }
        });
        if (prev.businessOther && $('regBizOtherChk')?.checked) {
          $('regBizOtherWrap')?.classList.remove('hidden');
          if ($('regBizOtherText')) $('regBizOtherText').value = prev.businessOther;
        }
      }
    }
  }

  const REGM_FIELD_DEFS = [
    { key: 'mobile', label: '📱 मोबाइल नंबर', inputId: 'regMobile' },
    { key: 'name', label: '👤 पूरा नाम', inputId: 'regName' },
    { key: 'studio', label: '🏢 स्टूडियो का नाम', inputId: 'regStudio' },
    { key: 'address', label: '📍 पता', inputId: 'regAddress' },
    { key: 'clientCity', label: '🏙️ शहर', inputId: 'regClientCity' },
    { key: 'clientState', label: '🗺️ स्टेट / राज्य', inputId: 'regClientState' },
    { key: 'email', label: '📧 ईमेल आईडी', inputId: 'regEmail' },
    { key: 'businessType', label: '💼 Business Type (व्यवसाय प्रकार)', inputId: null }
  ];

  const REGM_BIZ_CHIPS = [
    { key: 'Studio', label: 'Studio' },
    { key: 'Freelancer', label: 'Freelancer' },
    { key: 'Album Designer', label: 'Album Designer' },
    { key: 'Video Editor', label: 'Video Editor' },
    { key: 'CSC / Online Job', label: 'CSC / Online Job' },
    { key: 'Other', label: 'Other' }
  ];

  function applyRegistrationMasterConfig() {
    const cfg = getRegMasterCfg();
    const formEl = $('clientRegistrationForm');
    const pausedBanner = $('regPausedBanner');
    if (pausedBanner) {
      pausedBanner.textContent = cfg.pausedMessage || '⏳ अभी ऑनलाइन रजिस्ट्रेशन अस्थायी रूप से बंद है। कृपया सहायता के लिए संपर्क करें।';
      pausedBanner.classList.toggle('hidden', !!cfg.formEnabled);
    }
    if (formEl) formEl.classList.toggle('hidden', !cfg.formEnabled);
    $('regViewWorkshopsBtn')?.classList.toggle('hidden', !cfg.showWorkshopsListBtn);

    const canQuickPass = !!(cfg.allowPassFeature && cfg.showQuickPassBtn);
    $('regQuickPassToggleBtn')?.classList.toggle('hidden', !canQuickPass);
    if (!canQuickPass) $('regQuickPassLookupBox')?.classList.add('hidden');
    $('refreshRegFormBtn')?.classList.toggle('hidden', !cfg.showRefreshBtn);

    // Individual Business Type chips visibility
    const bizGroup = $('regBizTypeGroup');
    let anyBizChipShown = false;
    if (bizGroup) {
      bizGroup.querySelectorAll('.reg-biz-chk').forEach(chk => {
        const on = cfg.bizOptions[chk.value] !== false;
        if (on) anyBizChipShown = true;
        const chipLbl = chk.closest('.biz-chip');
        if (chipLbl) chipLbl.classList.toggle('hidden', !on);
        if (!on) chk.checked = false;
      });
    } else {
      anyBizChipShown = Object.values(cfg.bizOptions).some(Boolean);
    }
    if (cfg.bizOptions.Other === false) {
      $('regBizOtherWrap')?.classList.add('hidden');
    }

    REGM_FIELD_DEFS.forEach(fd => {
      const f = (cfg.fields && cfg.fields[fd.key]) || { show: true, req: false };
      let showRow = !!f.show;
      if (fd.key === 'businessType' && !anyBizChipShown) showRow = false;
      const rowEl = document.querySelector(`[data-reg-field="${fd.key}"]`);
      if (rowEl) {
        rowEl.classList.toggle('hidden', !showRow);
        const lblEl = rowEl.querySelector('label[data-base-label]');
        if (lblEl) {
          const base = lblEl.getAttribute('data-base-label') || lblEl.textContent.replace(/\s*\*$/, '').trim();
          lblEl.textContent = f.req ? `${base} *` : base;
        }
      }
      if (fd.inputId && $(fd.inputId)) {
        $(fd.inputId).required = !!(cfg.formEnabled && showRow && f.req);
      }
    });

    $('regEmailHintNote')?.classList.toggle('hidden', !(cfg.fields.email.show && cfg.showEmailHint));
    if (!cfg.fields.clientState.show && $('regClientState')) {
      $('regClientState').value = cfg.defaultState || 'CHHATTISGARH';
    }

    const showUserId = !!cfg.showUserIdField;
    const showPin = !!cfg.showPinField;
    const showCredBox = !!(cfg.showCredentialsBox && (showUserId || showPin));
    $('regCredBox')?.classList.toggle('hidden', !showCredBox);
    $('regUserIdRow')?.classList.toggle('hidden', !(showCredBox && showUserId));
    $('regPinRow')?.classList.toggle('hidden', !(showCredBox && showPin));
    if ($('regAutoPinPreview')) {
      $('regAutoPinPreview').required = !!(cfg.formEnabled && showCredBox && showPin);
      if (!showPin && !/^\d{4}$/.test(String($('regAutoPinPreview').value || '').trim())) {
        $('regAutoPinPreview').value = gen4DigitPin();
      }
    }

    const wsRowsConfig = [
      { rowId: 'regSysDateRow', show: !!cfg.showRegSysDate, selId: null },
      { rowId: 'regWsCityRow', show: !!cfg.showWsCity, selId: 'regWorkshopCity' },
      { rowId: 'regWsCategoryRow', show: !!cfg.showWsCategory, selId: 'regMode' },
      { rowId: 'regWsDateRow', show: !!cfg.showWsDate, selId: 'regDate' },
      { rowId: 'regWsTimeRow', show: !!cfg.showWsTime, selId: 'regTime' }
    ];
    const anyWsSubRow = wsRowsConfig.some(r => r.show);
    const showWsBox = !!(cfg.showWorkshopBox && anyWsSubRow);
    $('regWorkshopBox')?.classList.toggle('hidden', !showWsBox);
    wsRowsConfig.forEach(item => {
      $(item.rowId)?.classList.toggle('hidden', !(showWsBox && item.show));
      if (item.selId && $(item.selId)) {
        $(item.selId).required = !!(cfg.formEnabled && showWsBox && item.show);
      }
    });

    $('selectedWorkshopSummary')?.classList.toggle('hidden', !(cfg.formEnabled && cfg.showWsSummary));
  }

  function validateMobileLive(evt) {
    const inp = $('regMobile');
    const warn = $('regMobileDupWarn');
    const uidInp = $('regUserIdDisplay');
    if (!inp) return false;
    const val = inp.value.replace(/\D/g, '').slice(0, 10);
    if (inp.value !== val) inp.value = val;
    if (uidInp) uidInp.value = val || 'मोबाइल नंबर ही User ID होगा';

    if (val.length < 10) {
      _lastDupPopupMobile = '';
      _lastPrefilledRepeatMobile = '';
    }
    if (val.length === 10 && !_cloudFullPublicColsLoaded && !_queriedMobilesCache[val]) {
      syncCloudRecordsForMobile(val).then(ok => {
        if (ok && $('regMobile') && $('regMobile').value.replace(/\D/g, '') === val) {
          validateMobileLive(evt);
        }
      });
    }
    const wsId = $('regTime')?.value || '';
    const existingMember = val.length === 10 ? findRegByMobile(val) : null;
    const isSameWsDup = !!(existingMember && wsId && findRegByMobileAndWorkshop(val, wsId));
    const isRepeatNewWs = !!(existingMember && !isSameWsDup);

    const cfg = getRegMasterCfg();
    if (isRepeatNewWs && cfg.enableRepeatLookup !== false && _lastPrefilledRepeatMobile !== val) {
      _lastPrefilledRepeatMobile = val;
      prefillRepeatMemberForm(existingMember);
    }

    inp.classList.toggle('input-error', isSameWsDup);
    if (warn) {
      if (isSameWsDup) {
        warn.className = 'inline-dup-warn';
        warn.textContent = '⚠️ चेतावनी: आपका यह मोबाइल नंबर इसी वर्कशॉप में ऑलरेडी रजिस्टर्ड है! कृपया दूसरी वर्कशॉप या नया नंबर चुनें।';
        warn.classList.remove('hidden');
      } else if (isRepeatNewWs && cfg.enableRepeatLookup !== false) {
        warn.className = 'inline-dup-warn is-repeat-info';
        warn.textContent = `🔁 रिपीट मेंबर (${existingMember.name}): आप पहले से पोर्टल में पंजीकृत हैं! नई वर्कशॉप के लिए आपका विवरण व पुराना PIN अपने आप भर दिया गया है।`;
        warn.classList.remove('hidden');
      } else {
        warn.className = 'inline-dup-warn hidden';
        warn.textContent = '';
      }
    }
    if (isSameWsDup && evt && (evt.type === 'input' || evt.type === 'blur' || evt.type === 'change')) {
      if (_lastDupPopupMobile !== val || evt.type === 'blur') {
        _lastDupPopupMobile = val;
        inp.blur();
        openDupMobileModal(val);
      }
    }
    return isSameWsDup;
  }

  function syncRegSystemDate() {
    const sysDateInp = $('regSysDateDisplay');
    if (sysDateInp) {
      const todayIso = getTodayIsoLocal();
      sysDateInp.value = fmtDateIN(todayIso) + ' (' + getHindiDayName(todayIso) + ')';
    }
  }

  function syncRegistrationView(preselectWs) {
    $('regBookNoticeBanner')?.classList.add('hidden');
    syncRegSystemDate();
    const pinInp = $('regAutoPinPreview');
    if (pinInp && (!pinInp.value || !/^\d{4}$/.test(pinInp.value.trim()))) {
      pinInp.value = gen4DigitPin();
    }
    if (session && session.role === 'End User' && $('regMobile') && !($('regMobile').value || '').trim()) {
      const myMob = String(session.mobile || session.userId || '').replace(/\D/g, '').slice(-10);
      if (myMob.length === 10) $('regMobile').value = myMob;
    }
    syncRegistrationDropdowns(preselectWs || null);
    applyRegistrationMasterConfig();
    validateMobileLive();
    renderLastSuccessCreds();
  }

  function syncRegistrationDropdowns(preselectWs) {
    const cityEl = $('regWorkshopCity');
    const modeEl = $('regMode');
    const dateEl = $('regDate');
    const timeEl = $('regTime');
    if (!modeEl || !cityEl || !dateEl || !timeEl) return;

    const cfg = getRegMasterCfg();
    const enabledCats = (db.categories || []).filter(c => c.enabled !== false);
    const allowedUpcoming = sortedWorkshops(
      db.workshops.filter(w => isWsUpcoming(w) && isWorkshopAllowedByCategory(w))
    );
    let effectivePreselect = preselectWs;
    if (!effectivePreselect && cfg.defaultWorkshopId) {
      const defMatch = allowedUpcoming.find(w => w.id === cfg.defaultWorkshopId);
      if (defMatch) effectivePreselect = defMatch;
    }

    // 1. शहर / बैच चयन (City First)
    const cities = Array.from(new Set(allowedUpcoming.map(w => w.city)));
    const prevCity = effectivePreselect ? effectivePreselect.city : cityEl.value;
    cityEl.innerHTML = cities.length
      ? cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')
      : '<option value="">कोई शहर उपलब्ध नहीं</option>';
    if (cities.includes(prevCity)) cityEl.value = prevCity;

    const selCity = cityEl.value || '';
    const byCity = allowedUpcoming.filter(w => w.city === selCity);

    // 2. कैटेगरी चुनें (Category Second for Selected City)
    const catIdsInCity = new Set(byCity.map(w => getWorkshopCategory(w)?.id).filter(Boolean));
    const catsForCity = enabledCats.filter(c => catIdsInCity.has(c.id));
    const prevCatId = modeEl.value;
    modeEl.innerHTML = catsForCity.length
      ? catsForCity.map(c => `<option value="${esc(c.id)}">${esc(c.name)}${c.typeLabel ? ' (' + esc(c.typeLabel) + ')' : ''}</option>`).join('')
      : '<option value="">इस शहर में कोई कैटेगरी चालू नहीं</option>';

    if (effectivePreselect && isWorkshopAllowedByCategory(effectivePreselect)) {
      const preCat = getWorkshopCategory(effectivePreselect);
      if (preCat && catsForCity.some(c => c.id === preCat.id)) modeEl.value = preCat.id;
    } else if (prevCatId && catsForCity.some(c => c.id === prevCatId)) {
      modeEl.value = prevCatId;
    }
    const selCatId = modeEl.value || '';
    const byCityAndCat = byCity.filter(w => getWorkshopCategory(w)?.id === selCatId);

    // 3. दिनांक चयन (Date Third)
    const dates = Array.from(new Set(byCityAndCat.map(w => w.date)));
    const prevDate = effectivePreselect ? effectivePreselect.date : dateEl.value;
    dateEl.innerHTML = dates.length
      ? dates.map(d => `<option value="${esc(d)}">${esc(fmtDateIN(d))} (${esc(getHindiDayName(d))})</option>`).join('')
      : '<option value="">कोई दिनांक नहीं</option>';
    if (dates.includes(prevDate)) dateEl.value = prevDate;

    // 4. समय चयन (Time Fourth)
    const selDate = dateEl.value;
    const byDate = byCityAndCat.filter(w => w.date === selDate);
    timeEl.innerHTML = byDate.length
      ? byDate.map(w => `<option value="${esc(w.id)}">${esc(w.time)} — ${esc(w.title)}</option>`).join('')
      : '<option value="">कोई समय उपलब्ध नहीं</option>';
    if (effectivePreselect && byDate.some(w => w.id === effectivePreselect.id)) {
      timeEl.value = effectivePreselect.id;
    }

    updateSelectedWorkshopSummary();
  }

  function updateSelectedWorkshopSummary() {
    const sumEl = $('selectedWorkshopSummary');
    const wsId = $('regTime')?.value;
    if (!sumEl) return;
    const ws = getWorkshopById(wsId);
    if (!ws) {
      sumEl.textContent = 'कृपया ऊपर से वर्कशॉप / मास्टर क्लास चुनें।';
      return;
    }
    const booked = getBookedCount(ws.id);
    const rem = Math.max(0, (Number(ws.capacity) || 0) - booked);
    sumEl.innerHTML = `
      <strong>${esc(modeHindi(ws))} — ${esc(ws.title)}</strong><br>
      दिनांक: ${esc(fmtDateIN(ws.date))} (${esc(getHindiDayName(ws.date))}) · समय: ${esc(ws.time)} (${esc(ws.duration || '-')})<br>
      स्थान: ${esc(ws.venue)}, ${esc(ws.city)}<br>
      आयोजक (${esc(orgHindi(ws.organizerType))}): ${esc(ws.organizerName)} (${esc(ws.contactNo)})${canViewLiveWorkshopStats() ? ` · शेष सीटें: <strong>${rem}/${ws.capacity}</strong>` : ''}
    `;
  }

  function sendAppsScriptEmail(payload) {
    const toEmail = String((payload && (payload.email || payload.to)) || '').trim();
    if (!toEmail) return Promise.resolve({ sent: false, reason: 'no_email' });

    const customUrl = ((db.settings && db.settings.emailScriptUrl) || '').trim();
    const isHttp = typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol);
    const useVercelBrevo = !customUrl || customUrl.startsWith('/') || customUrl.includes('/api/send-email');

    if (useVercelBrevo && isHttp) {
      const endpoint = customUrl || '/api/send-email';
      return fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(async resp => {
          const json = await resp.json().catch(() => ({}));
          if (resp.ok && json.ok) return { sent: true, messageId: json.messageId || '' };
          return { sent: false, reason: json.error || ('http_' + resp.status) };
        })
        .catch(err => ({ sent: false, reason: String(err && err.message ? err.message : 'network_error') }));
    }

    if (customUrl && /^https?:\/\//i.test(customUrl)) {
      return fetch(customUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(() => ({ sent: true }))
        .catch(() => ({ sent: false, reason: 'network_error' }));
    }

    return Promise.resolve({
      sent: false,
      reason: isHttp ? 'no_email_endpoint' : 'ऑफ़लाइन file:// मोड में ईमेल नहीं जाता — लाइव Vercel लिंक पर उपयोग करें।'
    });
  }

  async function handleRegistrationSubmit(e) {
    e.preventDefault();
    const cfg = getRegMasterCfg();
    if (!cfg.formEnabled) {
      showToast(cfg.pausedMessage || '⏳ अभी ऑनलाइन रजिस्ट्रेशन अस्थायी रूप से बंद है।', 4000);
      return;
    }
    const fCfg = cfg.fields || {};
    const isFieldReq = k => !!(fCfg[k] && fCfg[k].show && fCfg[k].req);

    const nameRaw = ($('regName')?.value || '').trim();
    const mobile = ($('regMobile')?.value || '').replace(/\D/g, '');
    const clientCityRaw = ($('regClientCity')?.value || '').trim();
    const stateRaw = fCfg.clientState && fCfg.clientState.show
      ? ($('regClientState')?.value || '').trim().toUpperCase()
      : '';
    const state = stateRaw || cfg.defaultState || 'CHHATTISGARH';
    const address = ($('regAddress')?.value || '').trim();
    const email = ($('regEmail')?.value || '').trim();
    const studio = ($('regStudio')?.value || '').trim();
    const bizChecked = Array.from(document.querySelectorAll('.reg-biz-chk:checked')).map(c => c.value);
    const bizOtherTxt = ($('regBizOtherText')?.value || '').trim();
    if ($('regBizOtherChk')?.checked && cfg.bizOptions.Other !== false && !bizOtherTxt) {
      showToast('कृपया "Other" व्यवसाय टाइप के आगे अपना व्यवसाय लिखें।');
      $('regBizOtherText')?.focus();
      return;
    }
    const businessTypes = bizChecked.map(v => ((v === 'Other' || v === 'अन्य') && bizOtherTxt ? `Other (${bizOtherTxt})` : v));
    const businessType = businessTypes.join(', ');
    const pinRaw = ($('regAutoPinPreview')?.value || '').replace(/\D/g, '');
    const wsId = $('regTime')?.value;

    if ((isFieldReq('mobile') && mobile.length !== 10) || (mobile.length > 0 && mobile.length !== 10)) {
      showToast('कृपया ठीक 10 अंकों का वैध मोबाइल नंबर भरें।');
      $('regMobile')?.focus();
      return;
    }
    if (isFieldReq('name') && !nameRaw) {
      showToast('कृपया पूरा नाम भरें।');
      $('regName')?.focus();
      return;
    }
    if (isFieldReq('studio') && !studio) {
      showToast('कृपया स्टूडियो का नाम भरें।');
      $('regStudio')?.focus();
      return;
    }
    if (isFieldReq('address') && !address) {
      showToast('कृपया पूरा पता भरें।');
      $('regAddress')?.focus();
      return;
    }
    if (isFieldReq('clientCity') && !clientCityRaw) {
      showToast('कृपया शहर का नाम भरें।');
      $('regClientCity')?.focus();
      return;
    }
    if (isFieldReq('clientState') && !stateRaw) {
      showToast('कृपया स्टेट (राज्य) चुनें।');
      $('regClientState')?.focus();
      return;
    }
    if (isFieldReq('email') && !email) {
      showToast('कृपया ईमेल आईडी भरें।');
      $('regEmail')?.focus();
      return;
    }
    if (isFieldReq('businessType') && !bizChecked.length) {
      showToast('कृपया कम से कम एक Business Type चुनें।');
      return;
    }

    if (mobile.length === 10) {
      await syncCloudRecordsForMobile(mobile);
    }
    const prevMember = mobile.length === 10 ? findRegByMobile(mobile) : null;
    let ws = getWorkshopById(wsId);
    if (!ws && (!cfg.showWorkshopBox || !cfg.showWsTime)) {
      ws =
        (cfg.defaultWorkshopId ? getWorkshopById(cfg.defaultWorkshopId) : null) ||
        sortedWorkshops((db.workshops || []).filter(w => isWsUpcoming(w) && isWorkshopAllowedByCategory(w)))[0] ||
        null;
    }
    if (!ws) {
      showToast('कृपया वैध क्लास या वर्कशॉप चुनें।');
      return;
    }
    if (mobile.length === 10 && findRegByMobileAndWorkshop(mobile, ws.id)) {
      validateMobileLive({ type: 'change' });
      openDupMobileModal(mobile);
      showToast('⚠️ आपका मोबाइल नंबर इस वर्कशॉप में पहले से ही रजिस्टर्ड है!', 4500);
      return;
    }

    const showPinInput = !!(cfg.showCredentialsBox && cfg.showPinField);
    if (showPinInput && !/^\d{4}$/.test(pinRaw)) {
      showToast('पासवर्ड PIN ठीक 4 अंकों का होना चाहिए (उदा. 4829)।');
      $('regAutoPinPreview')?.focus();
      return;
    }
    const finalPin = /^\d{4}$/.test(pinRaw) ? pinRaw : gen4DigitPin();

    const rem = Math.max(0, (Number(ws.capacity) || 0) - getBookedCount(ws.id));
    if (rem <= 0) {
      showToast('क्षमा करें, इस वर्कशॉप / मास्टर क्लास में सीटें फुल हो चुकी हैं।');
      return;
    }

    const name = nameRaw || studio || (mobile ? 'Member ' + mobile.slice(-4) : 'Guest Member');
    const clientCity = clientCityRaw || ws.city || '';
    const finalMobile = mobile || ('9900' + String(Date.now()).slice(-6));
    const isAdminSess = !!(session && isAdminOrSuper(session.role));
    const regUniqueId = isAdminSess
      ? nextId('REG', db.registrations)
      : ('REG-' + Date.now().toString().slice(-6) + String(Math.floor(10 + Math.random() * 90)));
    const nowIso = new Date().toISOString();
    const newReg = {
      id: regUniqueId,
      name,
      mobile: finalMobile,
      clientCity,
      state,
      address,
      email,
      studio,
      businessType,
      businessTypes,
      businessOther: bizOtherTxt,
      workshopId: ws.id,
      categoryId: ws.categoryId || (getWorkshopCategory(ws)?.id || ''),
      mode: ws.mode,
      city: ws.city,
      date: ws.date,
      time: ws.time,
      userId: finalMobile,
      pin: (prevMember && prevMember.pin) ? prevMember.pin : finalPin,
      status: 'Registered',
      attendanceMethod: '',
      checkinAt: '',
      purchased: false,
      finalAmount: 0,
      payMode: '',
      dealerId: isDealerPartnerSession() ? session.id : '',
      commissionAmount: 0,
      licenseKey: '',
      rescheduledFrom: '',
      note: '',
      regDate: getTodayIsoLocal(),
      createdAt: nowIso,
      updatedAt: nowIso
    };

    db.registrations.push(newReg);
    syncMembersFromRegistrations(db, true);
    if (!_cloudFullPublicColsLoaded) {
      db.settings = db.settings || {};
      db.settings.wsPublicCounts = db.settings.wsPublicCounts || {};
      const prevHint = Number(db.settings.wsPublicCounts[ws.id]) || 0;
      const locCnt = db.registrations.filter(r => r.workshopId === ws.id).length;
      db.settings.wsPublicCounts[ws.id] = Math.max(locCnt, prevHint + 1);
    }
    saveDB();
    activePassRegId = newReg.id;

    if (email && db.settings.sendWelcomeEmail !== false) {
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
      }).then(mailRes => {
        if (mailRes && mailRes.sent) {
          showToast(`📧 वेलकम ईमेल (${email}) पर भेज दिया गया!`);
        }
      });
    }

    $('clientRegistrationForm')?.reset();
    $('regBizOtherWrap')?.classList.add('hidden');
    $('regBookNoticeBanner')?.classList.add('hidden');
    if ($('regAutoPinPreview')) $('regAutoPinPreview').value = gen4DigitPin();
    syncRegSystemDate();
    syncRegistrationView(ws);
    renderDashboardView();
    renderWorkshopsView();
    if (cfg.allowPassFeature && cfg.autoOpenPassOnSubmit) {
      openPassModal(newReg.id);
    }
    if (_cloudQuotaExhausted) {
      showToast('✔ लोकल रजिस्ट्रेशन सेव! ⚠️ Firebase फ्री कोटा समाप्त होने से क्लाउड सिंक 1:30 PM IST के बाद होगा।', 5500);
    } else {
      showToast(cfg.showCredentialsBox && cfg.showPinField ? '✔ रजिस्ट्रेशन सफल! आपका User ID व 4-अंक PIN तैयार है।' : '✔ आपका रजिस्ट्रेशन सफलतापूर्वक पूरा हो गया!');
    }
  }

  // ==================== PURE-JS QR CODE GENERATOR (ISO/IEC 18004, V1–V8 Level L) ====================
  const QR_V_SPEC = [
    null,
    { size: 21, dataBytes: 19, ecc: 7, blocks: [19], align: [] },
    { size: 25, dataBytes: 34, ecc: 10, blocks: [34], align: [6, 18] },
    { size: 29, dataBytes: 55, ecc: 15, blocks: [55], align: [6, 22] },
    { size: 33, dataBytes: 80, ecc: 20, blocks: [80], align: [6, 26] },
    { size: 37, dataBytes: 108, ecc: 26, blocks: [108], align: [6, 30] },
    { size: 41, dataBytes: 136, ecc: 18, blocks: [68, 68], align: [6, 34] },
    { size: 45, dataBytes: 156, ecc: 20, blocks: [78, 78], align: [6, 22, 38] },
    { size: 49, dataBytes: 194, ecc: 24, blocks: [97, 97], align: [6, 24, 42] }
  ];

  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (function initQrGf() {
    let v = 1;
    for (let i = 0; i < 255; i++) {
      QR_GF_EXP[i] = v;
      QR_GF_LOG[v] = i;
      v <<= 1;
      if (v & 256) v ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  })();

  function qrGfMul(a, b) {
    return a === 0 || b === 0 ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
  }

  function qrRsRemainder(dataBytes, eccLen) {
    let gen = [1];
    for (let i = 0; i < eccLen; i++) {
      const next = new Array(gen.length + 1).fill(0);
      const factor = QR_GF_EXP[i];
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= qrGfMul(gen[j], factor);
      }
      gen = next;
    }
    const res = new Array(eccLen).fill(0);
    for (let i = 0; i < dataBytes.length; i++) {
      const lead = dataBytes[i] ^ res[0];
      for (let j = 0; j < eccLen - 1; j++) res[j] = res[j + 1];
      res[eccLen - 1] = 0;
      for (let j = 0; j < eccLen; j++) res[j] ^= qrGfMul(gen[j + 1], lead);
    }
    return res;
  }

  function qrFormatBits(maskIdx) {
    const data = (1 << 3) | (maskIdx & 7); // EC Level L = 01
    let rem = data << 10;
    for (let b = 14; b >= 10; b--) {
      if ((rem >>> b) & 1) rem ^= 0x537 << (b - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function qrVersionBits(ver) {
    let rem = ver << 12;
    for (let b = 17; b >= 12; b--) {
      if ((rem >>> b) & 1) rem ^= 0x1f25 << (b - 12);
    }
    return (ver << 12) | rem;
  }

  function buildQrMatrix(text) {
    const utf8 = typeof TextEncoder !== 'undefined'
      ? Array.from(new TextEncoder().encode(String(text || '')))
      : Array.from(String(text || '')).map(c => c.charCodeAt(0) & 0xff);

    let ver = 8;
    for (let v = 1; v <= 8; v++) {
      if (utf8.length + 2 <= QR_V_SPEC[v].dataBytes) {
        ver = v;
        break;
      }
    }
    const spec = QR_V_SPEC[ver];
    const payload = utf8.slice(0, spec.dataBytes - 2);

    // Bitstream: Byte mode (0100), 8-bit count, payload bytes, terminator, pad bytes
    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(4, 4);
    pushBits(payload.length, 8);
    payload.forEach(b => pushBits(b, 8));
    const maxBits = spec.dataBytes * 8;
    pushBits(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    let padToggle = 0;
    while (bits.length < maxBits) {
      pushBits(padToggle % 2 === 0 ? 0xec : 0x11, 8);
      padToggle++;
    }

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }

    // Split into RS blocks & interleave
    const dataBlocks = [];
    const eccBlocks = [];
    let offset = 0;
    spec.blocks.forEach(bLen => {
      const chunk = codewords.slice(offset, offset + bLen);
      offset += bLen;
      dataBlocks.push(chunk);
      eccBlocks.push(qrRsRemainder(chunk, spec.ecc));
    });
    const finalBytes = [];
    const maxDataLen = Math.max(...spec.blocks);
    for (let i = 0; i < maxDataLen; i++) {
      dataBlocks.forEach(b => { if (i < b.length) finalBytes.push(b[i]); });
    }
    for (let i = 0; i < spec.ecc; i++) {
      eccBlocks.forEach(e => finalBytes.push(e[i]));
    }

    const n = spec.size;
    const mat = Array.from({ length: n }, () => new Array(n).fill(0));
    const isFunc = Array.from({ length: n }, () => new Array(n).fill(false));
    const setFunc = (r, c, val) => {
      if (r >= 0 && r < n && c >= 0 && c < n) {
        mat[r][c] = val ? 1 : 0;
        isFunc[r][c] = true;
      }
    };

    const drawFinder = (topR, leftC) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const rr = topR + dr;
          const cc = leftC + dc;
          if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
          const dark = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFunc(rr, cc, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    for (let i = 8; i < n - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    const centers = spec.align;
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const cr = centers[i];
        const cc = centers[j];
        if (isFunc[cr][cc] && !(cr === 6 || cc === 6)) continue;
        if ((i === 0 && j === 0) || (i === 0 && j === centers.length - 1) || (i === centers.length - 1 && j === 0)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Reserve format areas + dark module
    setFunc(n - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        setFunc(8, i, false);
        setFunc(i, 8, false);
      }
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, n - 1 - i, false);
      if (i < 7) setFunc(n - 1 - i, 8, false);
    }
    if (ver >= 7) {
      const vBits = qrVersionBits(ver);
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >>> i) & 1;
        const a = Math.floor(i / 3);
        const b = n - 11 + (i % 3);
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    // Place data bits in zig-zag
    const bitStream = [];
    finalBytes.forEach(byte => {
      for (let b = 7; b >= 0; b--) bitStream.push((byte >>> b) & 1);
    });
    let bitIdx = 0;
    let dirUp = true;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < n; step++) {
        const r = dirUp ? n - 1 - step : step;
        for (let lr = 0; lr < 2; lr++) {
          const c = right - lr;
          if (!isFunc[r][c]) {
            mat[r][c] = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
          }
        }
      }
      dirUp = !dirUp;
    }

    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (r, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    ];

    const applyFormat = (grid, maskId) => {
      const fmt = qrFormatBits(maskId);
      for (let i = 0; i < 15; i++) {
        const bit = (fmt >>> i) & 1;
        if (i < 6) grid[i][8] = bit;
        else if (i < 8) grid[i + 1][8] = bit;
        else grid[n - 15 + i][8] = bit;

        if (i < 8) grid[8][n - 1 - i] = bit;
        else if (i < 9) grid[8][15 - i] = bit;
        else grid[8][14 - i] = bit;
      }
    };

    const scoreGrid = grid => {
      let pen = 0;
      for (let r = 0; r < n; r++) {
        let run = 1;
        for (let c = 1; c < n; c++) {
          if (grid[r][c] === grid[r][c - 1]) run++;
          else {
            if (run >= 5) pen += run - 2;
            run = 1;
          }
        }
        if (run >= 5) pen += run - 2;
      }
      for (let c = 0; c < n; c++) {
        let run = 1;
        for (let r = 1; r < n; r++) {
          if (grid[r][c] === grid[r - 1][c]) run++;
          else {
            if (run >= 5) pen += run - 2;
            run = 1;
          }
        }
        if (run >= 5) pen += run - 2;
      }
      for (let r = 0; r < n - 1; r++) {
        for (let c = 0; c < n - 1; c++) {
          const v = grid[r][c];
          if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) pen += 3;
        }
      }
      return pen;
    };

    let bestMask = 0;
    let bestPen = Infinity;
    let bestMat = null;
    for (let m = 0; m < 8; m++) {
      const test = mat.map((row, r) =>
        row.map((val, c) => (isFunc[r][c] ? val : val ^ (maskFn[m](r, c) ? 1 : 0)))
      );
      applyFormat(test, m);
      const p = scoreGrid(test);
      if (p < bestPen) {
        bestPen = p;
        bestMask = m;
        bestMat = test;
      }
    }
    return bestMat;
  }

  function drawQrToCanvas(canvas, text, sizePx, quietModules) {
    if (!canvas) return null;
    const mat = buildQrMatrix(text);
    const n = mat.length;
    const q = quietModules !== undefined ? quietModules : 3;
    const totalModules = n + q * 2;
    const px = sizePx || 180;
    const cell = Math.max(2, Math.floor(px / totalModules));
    const actualSize = cell * totalModules;
    canvas.width = actualSize;
    canvas.height = actualSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, actualSize, actualSize);
    ctx.fillStyle = '#0f172a';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c]) {
          ctx.fillRect((c + q) * cell, (r + q) * cell, cell, cell);
        }
      }
    }
    return mat;
  }

  function getRegistrationQrPayload(reg, ws) {
    const cleanName = String((reg && reg.name) || '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .trim()
      .slice(0, 22);
    const mob = String((reg && reg.mobile) || '').trim();
    const pin = String((reg && reg.pin) || '').trim();
    const wsId = String((reg && reg.workshopId) || '').trim();
    const dt = String((reg && reg.date) || (ws && ws.date) || '').trim();
    return `SD-ALBUM|ID:${reg.id}|MOB:${mob}|PIN:${pin}|WS:${wsId}|DT:${dt}${cleanName ? '|N:' + cleanName : ''}`;
  }

  function generateEpassPng(reg) {
    if (!reg) return Promise.resolve(null);
    const ws = getWorkshopById(reg.workshopId);
    const qrText = getRegistrationQrPayload(reg, ws);

    const canvas = document.createElement('canvas');
    const W = 920;
    const H = 560;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return Promise.resolve(null);

    // Card background & outer border
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(18, 18, W - 36, H - 36);
    ctx.strokeStyle = '#113b94';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    // Top Header Banner
    const grad = ctx.createLinearGradient(18, 18, W - 18, 118);
    grad.addColorStop(0, '#0f2c73');
    grad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = grad;
    ctx.fillRect(18, 18, W - 36, 98);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 14px Poppins, Arial, sans-serif';
    ctx.fillText('OFFICIAL WORKSHOP & MASTER CLASS ENTRY PASS', 42, 46);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "Noto Sans Devanagari", Poppins, Arial, sans-serif';
    ctx.fillText('AI POWER ALBUM — रजिस्ट्रेशन ई-पास', 42, 82);

    ctx.fillStyle = '#dbeafe';
    ctx.font = '600 14px "Noto Sans Devanagari", Poppins, Arial, sans-serif';
    ctx.fillText(String((db.settings && db.settings.companySupportName) || 'ANSH COLOR LAB, Bilaspur - SD ALBUM'), 42, 105);

    // Right Pass ID Pill inside header
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(W - 210, 38, 168, 46);
    ctx.fillStyle = '#113b94';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('PASS ID:', W - 196, 56);
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(String(reg.id || ''), W - 196, 77);

    // Left Details Column
    let y = 152;
    const drawRow = (lbl, val, boldVal, col) => {
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 15px "Noto Sans Devanagari", Arial, sans-serif';
      ctx.fillText(lbl, 42, y);
      ctx.fillStyle = col || '#0f172a';
      ctx.font = (boldVal ? 'bold ' : '') + '16px "Noto Sans Devanagari", Arial, sans-serif';
      const txt = String(val || '-');
      ctx.fillText(txt.length > 46 ? txt.slice(0, 44) + '…' : txt, 195, y);
      y += 31;
    };

    const statusText = reg.purchased ? 'सॉफ्टवेयर खरीदा' : reg.status === 'Attended' ? 'उपस्थित (Present)' : 'पंजीकृत (Confirmed)';
    drawRow('सदस्य नाम:', reg.name + (reg.studio ? ' (' + reg.studio + ')' : ''), true, '#113b94');
    drawRow('मोबाइल नंबर:', reg.mobile, true);
    if (reg.businessType) drawRow('व्यवसाय टाइप:', reg.businessType, false);
    drawRow('शहर / पता:', (reg.address ? reg.address + ', ' : '') + (reg.clientCity || '') + (reg.state ? ' (' + reg.state + ')' : ''), false);
    drawRow('प्रोग्राम श्रेणी:', modeHindi(ws || reg), true, '#b91c1c');
    drawRow('शीर्षक:', ws ? ws.title : reg.city, true);
    drawRow('स्थान / शहर:', (reg.city || '') + (ws && ws.venue ? ' — ' + ws.venue : ''), false);
    drawRow('दिनांक व समय:', `${fmtDateIN(reg.date)} (${getHindiDayName(reg.date)}) · ${reg.time}`, true, '#15803d');
    drawRow('पास स्थिति:', statusText, true, '#0369a1');
    drawRow('इंचार्ज संपर्क:', ws ? `${ws.organizerName} (${ws.contactNo})` : String((db.settings && db.settings.whatsappNumber) || ''), false);

    // Bottom Sky-Blue Credentials Strip
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(38, H - 94, 560, 56);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(38, H - 94, 560, 56);
    ctx.fillStyle = '#0c4a6e';
    ctx.font = 'bold 15px "Noto Sans Devanagari", Arial, sans-serif';
    ctx.fillText(`🔐 पोर्टल User ID: ${reg.userId}     |     4-अंक PIN: ${reg.pin}`, 56, H - 60);

    // Right QR Box
    const qrBoxX = W - 285;
    const qrBoxY = 142;
    const qrBoxW = 242;
    const qrBoxH = 310;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH);
    ctx.strokeStyle = '#113b94';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH);

    const qrCanvas = document.createElement('canvas');
    drawQrToCanvas(qrCanvas, qrText, 210, 3);
    const qrDrawSize = 204;
    ctx.drawImage(qrCanvas, qrBoxX + (qrBoxW - qrDrawSize) / 2, qrBoxY + 14, qrDrawSize, qrDrawSize);

    ctx.fillStyle = '#113b94';
    ctx.font = 'bold 15px "Noto Sans Devanagari", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('हॉल एंट्री / अटेंडेंस QR पास', qrBoxX + qrBoxW / 2, qrBoxY + 242);
    ctx.fillStyle = '#c92a2a';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText(`${reg.id} · ${reg.mobile}`, qrBoxX + qrBoxW / 2, qrBoxY + 266);
    ctx.fillStyle = '#475569';
    ctx.font = '12px "Noto Sans Devanagari", Arial, sans-serif';
    ctx.fillText('प्रवेश के समय गेट पर दिखाएं', qrBoxX + qrBoxW / 2, qrBoxY + 290);
    ctx.textAlign = 'left';

    const dataUrl = canvas.toDataURL('image/png');
    const filename = `AI-Power-Album-Pass-${reg.id}.png`;
    return new Promise(resolve => {
      if (canvas.toBlob) {
        canvas.toBlob(blob => resolve({ blob, dataUrl, filename }), 'image/png');
      } else {
        resolve({ blob: null, dataUrl, filename });
      }
    });
  }

  function downloadPassPngFile(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleShareOrDownloadPass(regId, mode) {
    const reg = db.registrations.find(r => r.id === regId);
    if (!reg) return;
    const ws = getWorkshopById(reg.workshopId);
    const imgObj = await generateEpassPng(reg);
    if (!imgObj) return;

    const statusEl = $('passShareStatusBox');
    const waText =
      `AI POWER ALBUM रजिस्ट्रेशन ई-पास (${reg.id})\n` +
      `नाम: ${reg.name}\n` +
      `User ID: ${reg.userId} | PIN: ${reg.pin}\n` +
      `कार्यक्रम: ${ws ? ws.title : reg.city}\n` +
      `दिनांक व समय: ${fmtDateIN(reg.date)} (${reg.time})\n` +
      `स्थान: ${ws ? ws.venue + ', ' + ws.city : reg.city}`;

    if (mode === 'download') {
      downloadPassPngFile(imgObj.dataUrl, imgObj.filename);
      if (statusEl) {
        statusEl.classList.remove('hidden');
        statusEl.innerHTML =
          `✔ QR कोड सहित ई-पास इमेज (<strong>${esc(imgObj.filename)}</strong>) डाउनलोड हो गई है!` +
          `<img src="${imgObj.dataUrl}" alt="Generated QR E-Pass" class="epass-share-thumb" />`;
      }
      showToast('✔ QR कोड सहित ई-पास इमेज डाउनलोड हो गई!');
      return;
    }

    // Mode = whatsapp: try native image file share first (Mobile), fallback to download + clipboard copy + wa.me (Desktop)
    if (imgObj.blob && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
      try {
        const pngFile = new File([imgObj.blob], imgObj.filename, { type: 'image/png' });
        if (navigator.canShare({ files: [pngFile] })) {
          await navigator.share({
            files: [pngFile],
            title: `AI POWER ALBUM Pass (${reg.id})`,
            text: waText
          });
          if (statusEl) {
            statusEl.classList.remove('hidden');
            statusEl.innerHTML =
              `✔ पास इमेज (QR सहित) शेयर शीट में खुल गई है!` +
              `<img src="${imgObj.dataUrl}" alt="Generated QR E-Pass" class="epass-share-thumb" />`;
          }
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    downloadPassPngFile(imgObj.dataUrl, imgObj.filename);
    let copiedClip = false;
    if (imgObj.blob && navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== 'undefined') {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': imgObj.blob })]);
        copiedClip = true;
      } catch (e) {
        // Clipboard image write unsupported in some contexts
      }
    }
    window.open('https://wa.me/91' + reg.mobile + '?text=' + encodeURIComponent(waText), '_blank');
    if (statusEl) {
      statusEl.classList.remove('hidden');
      statusEl.innerHTML =
        `✔ <strong>QR कोड सहित पास इमेज जनरेट व डाउनलोड हो गई है (${esc(imgObj.filename)})</strong>${copiedClip ? ' व क्लिपबोर्ड पर कॉपी भी हो गई है' : ''}!<br>` +
        `<span class="muted-note" style="color:#166534;">अब खुले हुए WhatsApp चैट में यह इमेज 📎 Attach${copiedClip ? ' या Paste (Ctrl+V)' : ''} करके सीधे भेज दें।</span>` +
        `<img src="${imgObj.dataUrl}" alt="Generated QR E-Pass" class="epass-share-thumb" />`;
    }
    showToast('✔ QR पास इमेज डाउनलोड हो गई — WhatsApp में Attach करके शेयर करें!');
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
    const cfg = getRegMasterCfg();
    const ws = getWorkshopById(reg.workshopId);
    const showCredBox = !!cfg.showCredentialsBox;
    const showUid = showCredBox && cfg.showUserIdField !== false;
    const showPin = showCredBox && cfg.showPinField !== false;
    const allowPass = !!cfg.allowPassFeature;
    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="creds-success-head">✔ आपका रजिस्ट्रेशन सफलतापूर्वक कन्फर्म हो गया है!</div>
      <div class="creds-success-layout">
        <div style="flex:1;min-width:240px;">
          <div class="creds-grid-mini">
            <div><strong>नाम:</strong> ${esc(reg.name)}</div>
            ${showUid ? `<div><strong>मोबाइल / यूज़र ID:</strong> <span class="mono-pill">${esc(reg.userId)}</span></div>` : `<div><strong>मोबाइल नंबर:</strong> <span class="mono-pill">${esc(reg.mobile || reg.userId || '-')}</span></div>`}
            <div><strong>रजिस्ट्रेशन ID:</strong> ${esc(reg.id)}</div>
            ${showPin ? `<div><strong>4-अंक पासवर्ड (PIN):</strong> <span class="mono-pill">${esc(reg.pin)}</span></div>` : ''}
            <div><strong>कार्यक्रम:</strong> ${esc(ws ? ws.title : reg.city)}</div>
            <div><strong>कार्यक्रम दिनांक:</strong> ${esc(fmtDateIN(reg.date))} · ${esc(reg.time)}</div>
            <div><strong>रजिस्ट्रेशन दिनांक:</strong> ${esc(fmtDateIN(reg.regDate || (reg.createdAt || '').slice(0, 10)))}</div>
            ${reg.address ? `<div><strong>पता / शहर / स्टेट:</strong> ${esc(reg.address)} (${esc(reg.clientCity || '')}${reg.state ? ', ' + esc(reg.state) : ''})</div>` : ''}
            ${reg.businessType ? `<div><strong>व्यवसाय टाइप:</strong> ${esc(reg.businessType)}</div>` : ''}
          </div>
        </div>
        ${allowPass ? `
        <div class="creds-mini-qr">
          <canvas id="regSuccessQrCanvas"></canvas>
          <div class="epass-qr-caption">QR एंट्री पास<br>${esc(reg.id)}</div>
        </div>` : ''}
      </div>
      ${(showUid || showPin) ? '<p class="muted-note mt-8">कृपया अपना यूज़र ID व PIN सुरक्षित रखें — लॉगिन करने व हॉल में उपस्थिति लगाने के लिए यही काम आएगा।</p>' : ''}
      ${allowPass ? `
      <div class="card-actions-row mt-8">
        <button type="button" class="btn btn-primary btn-sm" data-open-pass="${esc(reg.id)}">🎫 ई-पास कार्ड खोलें / प्रिंट करें</button>
        <button type="button" class="btn btn-success btn-sm" data-share-pass-img="${esc(reg.id)}">💬 अपने व्हाट्सएप में रजिस्ट्रेशन पास शेयर करें (QR इमेज)</button>
      </div>` : ''}
    `;
    if (allowPass && $('regSuccessQrCanvas')) {
      drawQrToCanvas($('regSuccessQrCanvas'), getRegistrationQrPayload(reg, ws), 112, 2);
    }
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
          <div class="epass-layout">
            <div class="epass-details-col">
              <p><strong>पास ID:</strong> ${esc(reg.id)} | <strong>स्थिति:</strong> ${statusBadge(reg)}</p>
              <p><strong>क्लाइंट नाम:</strong> ${esc(reg.name)} ${reg.studio ? '(' + esc(reg.studio) + ')' : ''}</p>
              ${reg.businessType ? `<p><strong>व्यवसाय टाइप:</strong> ${esc(reg.businessType)}</p>` : ''}
              ${reg.address ? `<p><strong>पता / शहर / स्टेट:</strong> ${esc(reg.address)} (${esc(reg.clientCity || '')}${reg.state ? ', ' + esc(reg.state) : ''})</p>` : ''}
              <p><strong>यूज़र ID:</strong> <code>${esc(reg.userId)}</code> &nbsp; | &nbsp; <strong>PIN:</strong> <code>${esc(reg.pin)}</code></p>
              <p><strong>श्रेणी:</strong> ${esc(modeHindi(ws || reg))} — ${esc(ws ? ws.title : '')}</p>
              <p><strong>शहर / स्थान:</strong> ${esc(reg.city)} — ${esc(ws ? ws.venue : '')}</p>
              <p><strong>कार्यक्रम दि. व समय:</strong> ${esc(fmtDateIN(reg.date))} (${esc(getHindiDayName(reg.date))}) · ${esc(reg.time)}</p>
              <p><strong>रजिस्ट्रेशन दिनांक:</strong> ${esc(fmtDateIN(reg.regDate || (reg.createdAt || '').slice(0, 10)))}</p>
              <p><strong>इंचार्ज संपर्क:</strong> ${esc(ws ? ws.organizerName + ' (' + ws.contactNo + ')' : db.settings.whatsappNumber)}</p>
            </div>
            <div class="epass-qr-box">
              <canvas id="epassQrCanvas" class="epass-qr-canvas"></canvas>
              <div class="epass-qr-caption">हॉल एंट्री QR कोड<br>${esc(reg.id)}</div>
            </div>
          </div>
        </div>
        <div id="passShareStatusBox" class="epass-share-status hidden"></div>
      `;
      drawQrToCanvas($('epassQrCanvas'), getRegistrationQrPayload(reg, ws), 160, 2);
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
      `;
    }
    const listWrap = $('helpRequestsListWrap');
    const isAdminOrDealer = !!(session && (isAdminOrSuper(session.role) || session.role === 'Dealer'));
    if (listWrap) {
      if (!isAdminOrDealer) {
        listWrap.innerHTML = '<p class="muted-note">आपका अनुरोध कंपनी सपोर्ट डेस्क को सेव हो जाता है। सूची केवल एडमिन/डीलर को दिखती है।</p>';
      } else {
        const pend = (db.helpRequests || []).filter(x => x.status !== 'Resolved').length;
        const resv = (db.helpRequests || []).filter(x => x.status === 'Resolved').length;
        listWrap.innerHTML = `<p class="muted-note">ऊपर शीर्ष पर पूरा <strong>संदेश व सहायता इनबॉक्स</strong> दिया गया है। लंबित: <strong>${pend}</strong> · सॉल्व हुए: <strong>${resv}</strong></p>`;
      }
    }

    if (session && (session.role === 'End User' || isDealerPartnerSession())) {
      const lookupParty = findPartyByLookup(session.mobile || session.userId);
      if ($('helpName') && !$('helpName').value.trim()) $('helpName').value = (lookupParty && lookupParty.name) || session.name || '';
      if ($('helpMobile') && !$('helpMobile').value.trim()) $('helpMobile').value = String((lookupParty && lookupParty.mobile) || session.mobile || '').replace(/\D/g, '').slice(-10);
      if ($('helpCity') && !$('helpCity').value.trim()) $('helpCity').value = (lookupParty && lookupParty.city) || '';
    }

    const myTicketsWrap = $('myHelpTicketsWrap');
    if (myTicketsWrap) {
      const myMob = String((session && (session.mobile || session.userId)) || ($('helpMobile')?.value || '')).replace(/\D/g, '').slice(-10);
      const myTickets = myMob.length === 10
        ? (db.helpRequests || []).filter(h => String(h.mobile || '').replace(/\D/g, '').slice(-10) === myMob).slice().reverse()
        : [];
      if (!isAdminOrDealer && myTickets.length) {
        myTicketsWrap.innerHTML = `
          <h4 style="margin:0 0 6px;color:#113b94;">📋 मेरे भेजे गए सहायता अनुरोध व एडमिन जवाब (${myTickets.length})</h4>
          <table class="data-table">
            <thead><tr><th>दिनांक</th><th>विषय / संदेश</th><th>स्थिति व जवाब</th></tr></thead>
            <tbody>
              ${myTickets.map(h => `<tr>
                <td>${esc(fmtDateIN(String(h.createdAt).slice(0, 10)))}</td>
                <td><strong>${esc(h.type)}</strong><br>${esc(h.message)}</td>
                <td><span class="badge ${h.status === 'Resolved' ? 'badge-green' : 'badge-amber'}">${h.status === 'Resolved' ? '✔ सॉल्व' : '⏳ लंबित'}</span>${h.adminReply ? `<div class="muted-note" style="margin-top:4px;color:#113b94;">💬 ${esc(h.adminReply)}</div>` : ''}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        `;
      } else {
        myTicketsWrap.innerHTML = '';
      }
    }

    const adminInbox = $('helpAdminInboxSection');
    if (!adminInbox) return;
    adminInbox.classList.toggle('hidden', !isAdminOrDealer);
    if (!isAdminOrDealer) {
      adminInbox.innerHTML = '';
      return;
    }

    const allMsgs = (db.helpRequests || []).slice().reverse();
    const pendingCount = allMsgs.filter(h => h.status !== 'Resolved').length;
    const resolvedCount = allMsgs.filter(h => h.status === 'Resolved').length;

    let filtered = allMsgs;
    if (adminInboxFilter === 'pending') {
      filtered = allMsgs.filter(h => h.status !== 'Resolved');
    } else if (adminInboxFilter === 'resolved') {
      filtered = allMsgs.filter(h => h.status === 'Resolved');
    } else if (adminInboxFilter === 'forgot') {
      filtered = allMsgs.filter(h => classifyHelpCategory(h.type) === 'forgot' && h.status !== 'Resolved');
    } else if (adminInboxFilter === 'help') {
      filtered = allMsgs.filter(h => classifyHelpCategory(h.type) === 'help' && h.status !== 'Resolved');
    } else if (adminInboxFilter === 'request') {
      filtered = allMsgs.filter(h => classifyHelpCategory(h.type) === 'request' && h.status !== 'Resolved');
    } else if (adminInboxFilter === 'suggestion') {
      filtered = allMsgs.filter(h => classifyHelpCategory(h.type) === 'suggestion' && h.status !== 'Resolved');
    }

    adminInbox.innerHTML = `
        <div class="card-header-bar">
          <h3>🔔 एडमिन संदेश व सहायता इनबॉक्स (Help / अनुरोध / सुझाव / पासवर्ड भूलने के संदेश)</h3>
          <span class="badge ${pendingCount > 0 ? 'badge-red' : 'badge-green'}">लंबित: ${pendingCount} · सॉल्व: ${resolvedCount} · कुल: ${allMsgs.length}</span>
        </div>
        <div class="filter-pills mt-8">
          <button type="button" class="pill-btn ${adminInboxFilter === 'all' ? 'active' : ''}" data-inbox-filter="all">सभी (${allMsgs.length})</button>
          <button type="button" class="pill-btn ${adminInboxFilter === 'pending' ? 'active' : ''}" data-inbox-filter="pending">⏳ लंबित (${pendingCount})</button>
          <button type="button" class="pill-btn ${adminInboxFilter === 'help' ? 'active' : ''}" data-inbox-filter="help">सहायता (${allMsgs.filter(h => classifyHelpCategory(h.type) === 'help' && h.status !== 'Resolved').length})</button>
          <button type="button" class="pill-btn ${adminInboxFilter === 'request' ? 'active' : ''}" data-inbox-filter="request">अनुरोध (${allMsgs.filter(h => classifyHelpCategory(h.type) === 'request' && h.status !== 'Resolved').length})</button>
          <button type="button" class="pill-btn ${adminInboxFilter === 'suggestion' ? 'active' : ''}" data-inbox-filter="suggestion">सुझाव (${allMsgs.filter(h => classifyHelpCategory(h.type) === 'suggestion' && h.status !== 'Resolved').length})</button>
          <button type="button" class="pill-btn ${adminInboxFilter === 'forgot' ? 'active' : ''}" data-inbox-filter="forgot">🔑 फॉरगेट पासवर्ड (${allMsgs.filter(h => classifyHelpCategory(h.type) === 'forgot' && h.status !== 'Resolved').length})</button>
          <button type="button" class="pill-btn ${adminInboxFilter === 'resolved' ? 'active' : ''}" data-inbox-filter="resolved">✅ सॉल्व हुए (${resolvedCount})</button>
        </div>
        <div class="table-responsive mt-8">
          ${filtered.length
        ? `<table class="data-table">
                <thead><tr><th>दिनांक / माध्यम</th><th>प्रकार</th><th>पार्टी नाम व मोबाइल</th><th>शहर / पता</th><th>संदेश (डिटेल के लिए क्लिक करें)</th><th>स्थिति व एक्शन</th></tr></thead>
                <tbody>
                  ${filtered
          .map(h => {
            const isF = classifyHelpCategory(h.type) === 'forgot';
            const matched = findPartyByLookup(h.mobile || h.userId || h.email);
            return `<tr class="inbox-row-clickable" data-open-party-msg="${esc(h.id)}" title="क्लिक करके पार्टी का पूरा डेटाबेस विवरण देखें">
                        <td><strong>${esc(fmtDateIN(String(h.createdAt).slice(0, 10)))}</strong><br><span class="muted-note">${esc(h.channel || 'Portal')}</span></td>
                        <td><span class="badge ${isF ? 'badge-pink' : 'badge-blue'}">${esc(h.type)}</span></td>
                        <td><strong>${esc(h.name || (matched ? matched.name : '-'))}</strong><br><span class="muted-note">📞 ${esc(h.mobile || (matched ? matched.mobile : '-'))}</span></td>
                        <td>${esc(h.city || (matched ? matched.city : '-'))}</td>
                        <td>${esc(h.message)}</td>
                        <td class="table-actions">
                          <button type="button" class="btn btn-sm btn-primary" data-open-party-msg="${esc(h.id)}">👤 डिटेल / भेजें</button>
                          <button type="button" class="btn btn-sm ${h.status === 'Resolved' ? 'btn-green' : 'btn-red'}" data-toggle-help="${esc(h.id)}">${esc(h.status)}</button>
                        </td>
                      </tr>`;
          })
          .join('')}
                </tbody>
              </table>`
        : '<p class="muted-note">चयनित श्रेणी में अभी कोई संदेश नहीं है।</p>'
      }
        </div>
      `;
  }

  let _attQrStream = null;
  let _attQrScanTimer = null;
  let _attQrLastRaw = '';

  function stopAttendanceQrScanner() {
    clearTimeout(_attQrScanTimer);
    _attQrScanTimer = null;
    if (_attQrStream) {
      try { _attQrStream.getTracks().forEach(t => t.stop()); } catch (e) { }
      _attQrStream = null;
    }
    const vid = $('attQrVideo');
    if (vid) vid.srcObject = null;
  }

  function markAttendanceFromQrText(rawText) {
    const raw = String(rawText || '').trim();
    const resEl = $('attQrScanResult');
    if (!raw) return false;
    let targetReg = null;
    if (raw.includes('AI-POWER-ALBUM|')) {
      const parts = raw.split('|');
      const rid = (parts[1] || '').trim();
      const mob = (parts[2] || '').replace(/\D/g, '').slice(-10);
      if (rid) targetReg = (db.registrations || []).find(r => r.id === rid) || null;
      if (!targetReg && mob.length === 10) targetReg = findRegByMobileForCheckin(mob);
    } else if (/^REG-/i.test(raw)) {
      targetReg = (db.registrations || []).find(r => String(r.id || '').toUpperCase() === raw.toUpperCase()) || null;
    } else {
      const mob = raw.replace(/\D/g, '').slice(-10);
      if (mob.length === 10) {
        const selWs = $('attWorkshopSelect')?.value || 'all';
        if (selWs !== 'all') {
          targetReg = findRegByMobileAndWorkshop(mob, selWs) || findRegByMobileForCheckin(mob);
        } else {
          targetReg = findRegByMobileForCheckin(mob);
        }
      }
    }
    if (!targetReg) {
      if (resEl) {
        resEl.style.color = '#b91c1c';
        resEl.textContent = '❌ इस QR / नंबर का कोई रजिस्ट्रेशन नहीं मिला: ' + raw.slice(0, 40);
      }
      showToast('❌ QR कोड का रजिस्ट्रेशन नहीं मिला।');
      return false;
    }
    targetReg.status = 'Attended';
    targetReg.attendanceMethod = 'QR Pass Scan';
    targetReg.checkinAt = new Date().toISOString();
    targetReg.updatedAt = targetReg.checkinAt;
    saveDB();
    renderAttendanceTable();
    if (currentView === 'r-workshop') renderWorkshopReportView();
    flashScreen('save');
    if (resEl) {
      resEl.style.color = '#15803d';
      resEl.textContent = `✔ उपस्थित (P): ${targetReg.name} (${targetReg.mobile}) · ${targetReg.city} (${targetReg.id})`;
    }
    showToast(`✔ QR से उपस्थिति दर्ज: ${targetReg.name}`);
    return true;
  }

  async function startAttendanceQrScanner() {
    const box = $('attQrScannerBox');
    const hint = $('attQrCamHint');
    if (!box) return;
    box.classList.remove('hidden');
    $('attQrManualInput')?.focus();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (hint) hint.textContent = 'ब्राउज़र कैमरा उपलब्ध नहीं — नीचे बॉक्स में QR/ID स्कैन या टाइप करें';
      return;
    }
    try {
      stopAttendanceQrScanner();
      _attQrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const vid = $('attQrVideo');
      if (vid) {
        vid.srcObject = _attQrStream;
        await vid.play();
      }
      if ('BarcodeDetector' in window) {
        if (hint) hint.textContent = '📷 कैमरा तैयार — ई-पास का QR सामने रखें';
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const tick = async () => {
          if (!_attQrStream || box.classList.contains('hidden')) return;
          try {
            if (vid && vid.readyState >= 2) {
              const codes = await detector.detect(vid);
              if (codes && codes.length && codes[0].rawValue) {
                const val = codes[0].rawValue;
                if (val !== _attQrLastRaw) {
                  _attQrLastRaw = val;
                  markAttendanceFromQrText(val);
                  setTimeout(() => { _attQrLastRaw = ''; }, 2500);
                }
              }
            }
          } catch (e) { }
          _attQrScanTimer = setTimeout(tick, 350);
        };
        tick();
      } else if (hint) {
        hint.textContent = 'कैमरा सक्रिय (BarcodeDetector नहीं है) — हैंडहेल्ड स्कैनर से बॉक्स में स्कैन करें';
      }
    } catch (err) {
      if (hint) hint.textContent = 'कैमरा अनुमति नहीं मिली — नीचे बॉक्स में ID/मोबाइल या USB स्कैनर उपयोग करें';
    }
  }

  function appendFollowupFromHelp(h, notePrefix) {
    if (!h || !($('pdAlsoSaveFollowup')?.checked)) return;
    const mob = String(h.mobile || '').replace(/\D/g, '').slice(-10);
    const memberKey = mob.length === 10 ? mob : ('ID:' + String(h.userId || h.id || ''));
    if (!memberKey) return;
    if (!Array.isArray(db.followups)) db.followups = [];
    const now = new Date();
    const reply = ($('pdReplyMessage')?.value || '').trim();
    db.followups.push({
      id: makeUniqueFollowupId(),
      memberKey,
      mobile: mob || String(h.mobile || ''),
      memberName: h.name || 'Member',
      date: getTodayIsoLocal(),
      time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
      type: 'WhatsApp / Help',
      outcome: h.status === 'Resolved' ? 'Resolved Support' : 'Support Logged',
      nextDate: '',
      note: (notePrefix ? notePrefix + ': ' : '') + (h.message || '') + (reply ? ' | जवाब: ' + reply.slice(0, 80) : ''),
      createdBy: (session && (session.name || session.userId)) || 'Admin',
      createdAt: now.toISOString()
    });
  }

  function printOrOpenPaymentReceipt(regId) {
    const reg = (db.registrations || []).find(r => r.id === regId);
    if (!reg) return;
    const ws = getWorkshopById(reg.workshopId);
    const paid = reg.paidAmount !== undefined ? Number(reg.paidAmount) || 0 : (reg.purchased ? Number(reg.finalAmount) || 0 : 0);
    const bal = reg.balanceAmount !== undefined ? Number(reg.balanceAmount) || 0 : 0;
    const instRows = (reg.installmentSchedule || [])
      .map(i => `<tr><td>${esc(i.label)}</td><td>${esc(fmtDateIN(i.dueDate))}</td><td>₹${Math.round(Number(i.amount) || 0)}</td><td>${i.paid ? '✔ Paid (' + esc(fmtDateIN(i.paidDate)) + ')' : 'Due'}</td></tr>`)
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt - ${esc(reg.name)}</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a;max-width:680px;margin:0 auto;}h2{color:#1e3a8a;margin:0 0 4px;}table{width:100%;border-collapse:collapse;margin-top:12px;}th,td{border:1px solid #cbd5e1;padding:7px 10px;text-align:left;font-size:13px;}th{background:#f8fafc;}.box{border:1.5px solid #93c5fd;background:#eff6ff;padding:12px;border-radius:8px;margin-top:12px;}</style></head><body><h2>${esc((db.settings && db.settings.companySupportName) || 'ANSH COLOR LAB / SD ALBUM')}</h2><p><strong>AI POWER ALBUM — पेमेंट एवं लाइसेंस रसीद</strong> | दिनांक: ${esc(fmtDateIN(getTodayIsoLocal()))}</p><hr><p><strong>ग्राहक नाम:</strong> ${esc(reg.name)} ${reg.studio ? '(' + esc(reg.studio) + ')' : ''}<br><strong>मोबाइल:</strong> ${esc(reg.mobile)} | <strong>शहर:</strong> ${esc(reg.clientCity || reg.city || '-')}<br><strong>वर्कशॉप:</strong> ${esc(ws ? ws.title : reg.city)} (${esc(fmtDateIN(reg.date))})</p><div class="box"><strong>लाइसेंस की:</strong> <code>${esc(reg.licenseKey || '-')}</code><br><strong>कुल मूल्य:</strong> ₹${Math.round(Number(reg.finalAmount) || 0)} | <strong>जमा:</strong> ₹${Math.round(paid)} | <strong>शेष बकाया:</strong> ₹${Math.round(bal)}</div>${instRows ? `<table><thead><tr><th>किस्त</th><th>देय तिथि</th><th>राशि</th><th>स्थिति</th></tr></thead><tbody>${instRows}</tbody></table>` : ''}<p style="margin-top:16px;font-size:12px;color:#b91c1c;">IMPORTANT NOTICE: तय समय में भुगतान न होने पर सॉफ्टवेयर स्वतः बंद हो जाएगा और भुगतान के बाद पुनः चालू हो जाएगा।</p><script>window.onload=function(){window.print();}</script></body></html>`;
    const w = window.open('', '_blank', 'width=760,height=640');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } else {
      showToast('कृपया पॉपअप अनुमति दें ताकि रसीद प्रिंट हो सके।');
    }
  }

  function canDirectMobileAttendance() {
    return hasPermission('att_bypass_location');
  }

  function syncAttendanceCardModeUI() {
    const directMode = canDirectMobileAttendance();
    const badge = $('attModeBadge');
    if (badge) {
      badge.className = 'badge ' + (directMode ? 'badge-blue' : 'badge-green');
      badge.textContent = directMode
        ? '⚡ मोबाइल नंबर एंट्री (बिना लोकेशन जाँच)'
        : '📡 मोबाइल नंबर + लोकेशन वेरिफिकेशन';
    }
    const desc = $('attModeDesc');
    if (desc) {
      desc.textContent = directMode
        ? 'यहाँ कोई भी 10 अंकों का मोबाइल नंबर दर्ज करें और बटन दबाएँ — बिना लोकेशन ट्रेस किए तुरंत उपस्थिति (Attendance) दर्ज हो जाएगी।'
        : 'वर्कशॉप हॉल में पहुँचकर अपना रजिस्टर्ड 10 अंकों का मोबाइल नंबर डालें और बटन दबाएँ — मोबाइल नंबर व लोकेशन वेरिफाई करने के बाद उपस्थिति दर्ज हो जाएगी।';
    }
    const btn = $('geoCheckinBtn');
    if (btn && !btn.disabled) {
      btn.textContent = directMode
        ? '✔ उपस्थिति दर्ज करें (बिना लोकेशन)'
        : '📍 लोकेशन वेरिफाई कर उपस्थिति दर्ज करें';
    }
  }

  function renderAttendanceView() {
    syncAttendanceCardModeUI();
    if (!$('geoCheckinMobile')?.value) {
      hideAttUnregQuickBox();
    }
  }

  function renderAttendanceTable() {
    // Bottom attendance desk report table intentionally removed as per user request.
    return;
  }

  function getDefaultWorkshopForTodayAttendance(todayOnly) {
    const todayIso = getTodayIsoLocal();
    const list = db.workshops || [];
    const todayOffline = list.find(w => String(w.date || '') === todayIso && isWsOpen(w) && isCategoryOffline(w));
    if (todayOffline) return todayOffline;
    const todayAny = list.find(w => String(w.date || '') === todayIso && isWsOpen(w));
    if (todayAny || todayOnly) return todayAny || null;
    return sortedWorkshops(list).find(w => isWsOpen(w) && isWsUpcoming(w))
      || sortedWorkshops(list).find(w => isWsOpen(w))
      || sortedWorkshops(list)[0]
      || null;
  }

  function hideAttUnregQuickBox() {
    $('attUnregQuickBox')?.classList.add('hidden');
  }

  function openAttUnregQuickBox(mobile, prefillRec, preferredWs, customMsg) {
    const box = $('attUnregQuickBox');
    if (!box) return;
    const noticeEl = $('attUnregNoticeText');
    if (noticeEl) {
      noticeEl.textContent = customMsg || `⚠️ मोबाइल नंबर ${mobile} अभी रजिस्टर्ड नहीं है! नीचे अपना नाम व विवरण भरें — आपका रजिस्ट्रेशन और उपस्थिति (Present) एक साथ दर्ज हो जाएगी।`;
    }
    if ($('attUnregMobile')) $('attUnregMobile').value = mobile || '';
    if ($('attUnregName')) $('attUnregName').value = (prefillRec && prefillRec.name) || '';
    if ($('attUnregStudio')) $('attUnregStudio').value = (prefillRec && prefillRec.studio) || '';
    if ($('attUnregCity')) $('attUnregCity').value = (prefillRec && prefillRec.clientCity) || (preferredWs && preferredWs.city) || '';
    if ($('attUnregAddress')) $('attUnregAddress').value = (prefillRec && prefillRec.address) || '';

    const bizSel = Array.isArray(prefillRec && prefillRec.businessTypes) && prefillRec.businessTypes.length
      ? prefillRec.businessTypes
      : (prefillRec && prefillRec.businessType ? String(prefillRec.businessType).split(',').map(s => s.trim()) : ['Studio']);
    document.querySelectorAll('.att-biz-chk').forEach(chk => {
      chk.checked = bizSel.some(b => b.toLowerCase() === chk.value.toLowerCase());
    });

    const wsSel = $('attUnregWorkshopId');
    if (wsSel) {
      const targetWs = preferredWs || getDefaultWorkshopForTodayAttendance(false);
      const openUpcoming = sortedWorkshops((db.workshops || []).filter(w => isWsOpen(w) && isWsUpcoming(w)));
      const opts = openUpcoming.length ? openUpcoming : sortedWorkshops(db.workshops || []);
      wsSel.innerHTML = opts.length
        ? opts.map(w => `<option value="${esc(w.id)}">${esc(fmtDateIN(w.date))} · ${esc(w.city)} — ${esc(w.title)}</option>`).join('')
        : '<option value="">कोई सक्रिय वर्कशॉप नहीं</option>';
      if (targetWs && Array.from(wsSel.options).some(o => o.value === targetWs.id)) {
        wsSel.value = targetWs.id;
      }
    }

    const resEl = $('geoCheckinResult');
    if (resEl) {
      resEl.classList.add('hidden');
      resEl.innerHTML = '';
    }
    box.classList.remove('hidden');
    $('attUnregName')?.focus();
  }

  function findRegByMobileForCheckin(mobile) {
    const clean = String(mobile || '').replace(/\D/g, '');
    if (!clean) return null;
    const matches = (db.registrations || []).filter(r => String(r.mobile || '').trim() === clean);
    if (!matches.length) return null;
    const todayIso = getTodayIsoLocal();
    const todayMatch = matches.find(r => {
      const w = getWorkshopById(r.workshopId);
      return String((w && w.date) || r.date || '') === todayIso;
    });
    if (todayMatch) return todayMatch;
    const upcomingMatch = matches
      .filter(r => {
        const w = getWorkshopById(r.workshopId);
        return w ? isWsUpcoming(w) : String(r.date || '') >= todayIso;
      })
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))[0];
    if (upcomingMatch) return upcomingMatch;
    return matches.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))[0];
  }

  function showGeoResultPopup(isSuccess, titleText, badgeText, bodyHtml) {
    const modal = $('geoStatusModal');
    const card = $('geoStatusModalCard');
    const hdrTitle = $('geoModalHeaderTitle');
    const body = $('geoModalBody');
    const retryBtn = $('geoModalRetryBtn');
    const okBtn = $('geoModalOkBtn');
    if (!modal || !card || !body) return;

    card.classList.remove('is-success', 'is-error');
    card.classList.add(isSuccess ? 'is-success' : 'is-error');
    if (hdrTitle) {
      hdrTitle.textContent = isSuccess ? '✅ उपस्थिति दर्ज कन्फर्मेशन' : '❌ उपस्थिति दर्ज नहीं हुई';
    }
    body.innerHTML = `
      <div class="geo-modal-hero">
        <div class="geo-modal-ico">${isSuccess ? '✅' : '❌'}</div>
        <div class="geo-modal-title">${esc(titleText)}</div>
        <div class="geo-modal-badge ${isSuccess ? 'is-success' : 'is-error'}">${esc(badgeText)}</div>
        ${bodyHtml}
      </div>
    `;
    if (retryBtn) retryBtn.classList.toggle('hidden', !!isSuccess);
    if (okBtn) {
      okBtn.className = isSuccess ? 'btn btn-success' : 'btn btn-outline-dark';
      okBtn.textContent = isSuccess ? '✔ ठीक है (OK)' : 'बंद करें';
    }
    modal.classList.remove('hidden');
  }

  function showAttendanceFailReason(shortHeadline, reasonHtml, btn, defaultBtnTxt, badgeOverride) {
    const resEl = $('geoCheckinResult');
    if (btn) {
      btn.disabled = false;
      btn.textContent = defaultBtnTxt;
    }
    if (resEl) {
      resEl.classList.remove('hidden', 'alert-success', 'alert-danger', 'alert-warning', 'geo-res-big', 'is-success', 'is-error', 'is-loading');
      resEl.className = 'status-box geo-res-big is-error';
      resEl.innerHTML = `<div class="geo-res-big-title">❌ ${esc(shortHeadline)}</div><div>${reasonHtml}</div>`;
    }
    showGeoResultPopup(
      false,
      shortHeadline,
      badgeOverride || 'FAILED — फिर से ट्राई करें',
      `<div class="geo-modal-reason">${reasonHtml}</div>`
    );
  }

  async function verifyLocationAndMarkAttendance(reg, ws, opts) {
    const cfg = Object.assign({
      simulated: false,
      directMode: canDirectMobileAttendance(),
      btnEl: $('geoCheckinBtn'),
      defaultBtnTxt: canDirectMobileAttendance() ? '✔ उपस्थिति दर्ज करें (बिना लोकेशन)' : '📍 लोकेशन वेरिफाई कर उपस्थिति दर्ज करें',
      isNewCombined: false
    }, opts || {});
    const resEl = $('geoCheckinResult');
    const mobile = String(reg.mobile || '').replace(/\D/g, '');

    const onBlocked = (headline, reasonHtml) => {
      if (cfg.isNewCombined) {
        hideAttUnregQuickBox();
        if ($('geoCheckinMobile') && mobile) $('geoCheckinMobile').value = mobile;
        showAttendanceFailReason(
          'रजिस्ट्रेशन पूरा हुआ · उपस्थिति के लिए लोकेशन आवश्यक है',
          `<div style="color:#15803d;font-weight:800;margin-bottom:4px;">✔ आपका नया रजिस्ट्रेशन (${esc(reg.name)} · ID: ${esc(reg.id)} · PIN: ${esc(reg.pin)}) सेव हो गया है!</div>` + reasonHtml,
          cfg.btnEl,
          cfg.defaultBtnTxt,
          'REGISTERED · LOCATION REQUIRED'
        );
      } else {
        showAttendanceFailReason(headline, reasonHtml, cfg.btnEl, cfg.defaultBtnTxt);
      }
    };

    const finalize = async (lat, lng, methodLabel, skipGeoVerify) => {
      const targetLat = Number(ws.lat);
      const targetLng = Number(ws.lng);
      const radius = Number(ws.radiusMeters) || 300;
      const dist = skipGeoVerify ? 0 : haversineMeters(lat, lng, targetLat, targetLng);

      if (!skipGeoVerify && isCategoryOffline(ws) && dist > radius && !cfg.simulated) {
        onBlocked(
          'उपस्थिति दर्ज नहीं हुई! कृपया फिर से ट्राई करें',
          `आपकी वर्तमान लोकेशन <strong>"${esc(ws.venue || ws.city)}"</strong> हॉल से लगभग <strong>${Math.round(dist)} मीटर दूर</strong> है (अनुमत दायरा: <strong>${radius} मीटर</strong>)। कृपया वर्कशॉप हॉल के अंदर आकर फिर से ट्राई करें।`
        );
        return;
      }

      reg.status = 'Attended';
      reg.attendanceMethod = skipGeoVerify
        ? methodLabel
        : methodLabel + (ws.mode === 'Offline' ? ' (' + Math.round(dist) + 'm)' : ' (ऑनलाइन)');
      reg.checkinAt = new Date().toISOString();
      reg.updatedAt = reg.checkinAt;

      let cloudSyncedNow = !_cloudFs;
      if (_cloudFs) {
        try {
          const ref = _cloudFs.collection('registrations').doc(String(reg.id));
          if (cfg.isNewCombined) {
            await ref.set(JSON.parse(JSON.stringify(reg)), { merge: true });
          } else {
            await ref.update({
              status: reg.status,
              attendanceMethod: reg.attendanceMethod,
              checkinAt: reg.checkinAt,
              updatedAt: reg.updatedAt
            });
          }
          if (!_cloudKnownIds.registrations) _cloudKnownIds.registrations = new Set();
          if (!_cloudLastSig.registrations) _cloudLastSig.registrations = {};
          _cloudKnownIds.registrations.add(String(reg.id));
          _cloudLastSig.registrations[String(reg.id)] = docSig(reg);
          clearPendingCloudId('registrations', String(reg.id));
          cloudSyncedNow = true;
        } catch (upErr) {
          addPendingCloudIds('registrations', [reg]);
          if (isFirestoreQuotaErr(upErr)) _cloudQuotaExhausted = true;
          cloudSyncedNow = false;
        }
      }
      saveDB();
      hideAttUnregQuickBox();

      if (cfg.btnEl) {
        cfg.btnEl.disabled = false;
        cfg.btnEl.textContent = cfg.defaultBtnTxt;
      }
      if ((skipGeoVerify || cfg.isNewCombined) && $('geoCheckinMobile')) {
        $('geoCheckinMobile').value = '';
      }

      const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const distBadge = (!skipGeoVerify && ws.mode === 'Offline') ? `हॉल से दूरी: <strong>${Math.round(dist)} मीटर</strong> · ` : '';
      const verifyStatusText = skipGeoVerify
        ? 'बिना लोकेशन जाँच (Direct Mobile Entry)'
        : (ws.mode === 'Offline' ? `हॉल से ${Math.round(dist)} मीटर (GPS Verified)` : 'ऑनलाइन चेक-इन');
      const cloudNote = _cloudFs
        ? (cloudSyncedNow ? '<span style="color:#15803d;font-weight:800;">☁️ क्लाउड सिंक: ✔ तुरंत सेव</span>' : '<span style="color:#b45309;font-weight:700;">⚠️ फोन पर सेव (क्लाउड सिंक लंबित)</span>')
        : '';

      const titleMain = cfg.isNewCombined
        ? 'रजिस्ट्रेशन व उपस्थिति (PRESENT) दोनों सफलतापूर्वक दर्ज हो गए!'
        : 'आपकी उपस्थिति सफलतापूर्वक दर्ज हो गई!';

      if (resEl) {
        resEl.classList.remove('hidden');
        resEl.className = 'status-box geo-res-big is-success';
        resEl.innerHTML =
          `<div class="geo-res-big-title">✅ ${esc(titleMain)}</div>` +
          `<div><strong>${esc(reg.name)}</strong> (${esc(reg.mobile)}) — <strong style="color:#15803d;">✔ PRESENT (उपस्थित)</strong>${cfg.isNewCombined ? ` · ID: <code>${esc(reg.id)}</code> · PIN: <code>${esc(reg.pin)}</code>` : ''}<br>` +
          `${esc(ws.title || ws.city)} · ${esc(fmtDateIN(ws.date))} · ${distBadge}समय: ${esc(timeStr)}${cloudNote ? '<br>' + cloudNote : ''}</div>`;
      }

      showGeoResultPopup(
        true,
        titleMain,
        cfg.isNewCombined ? '✔ REGISTERED & PRESENT' : '✔ PRESENT (उपस्थित)',
        `<div class="geo-modal-details">` +
        `<div><strong>👤 नाम:</strong> ${esc(reg.name)}</div>` +
        `<div><strong>📱 मोबाइल:</strong> ${esc(reg.mobile)}</div>` +
        `${cfg.isNewCombined ? `<div><strong>🎟️ रजिस्ट्रेशन ID / PIN:</strong> ${esc(reg.id)} · PIN: <strong>${esc(reg.pin)}</strong></div>` : ''}` +
        `${reg.clientCity ? `<div><strong>📍 शहर:</strong> ${esc(reg.clientCity)}</div>` : ''}` +
        `<div><strong>🎓 वर्कशॉप:</strong> ${esc(ws.title || ws.city)} (${esc(fmtDateIN(ws.date))})</div>` +
        `<div><strong>🏛️ स्थान:</strong> ${esc(ws.venue || ws.city)}</div>` +
        `<div><strong>📡 स्थिति:</strong> ${verifyStatusText} · समय: ${esc(timeStr)}</div>` +
        `${cloudNote ? `<div style="margin-top:4px;">${cloudNote}</div>` : ''}` +
        `</div>`
      );

      if (currentView === 'dashboard') renderDashboardView();
      if (currentView === 'r-workshop') renderWorkshopReportView();
      showToast(cfg.isNewCombined ? '✔ आपका रजिस्ट्रेशन और उपस्थिति दोनों दर्ज हो गए!' : '✔ आपकी उपस्थिति (Attendance) सफलतापूर्वक दर्ज हो गई!');
    };

    if (cfg.directMode) {
      await finalize(Number(ws.lat) || 0, Number(ws.lng) || 0, 'मोबाइल नं. एंट्री (बिना लोकेशन)', true);
      return;
    }
    if (cfg.simulated) {
      await finalize(Number(ws.lat), Number(ws.lng), 'Admin Test GPS', false);
      return;
    }
    if (!isCategoryOffline(ws)) {
      await finalize(Number(ws.lat), Number(ws.lng), 'Online Self Check-in', false);
      return;
    }
    if (!navigator.geolocation) {
      onBlocked(
        'उपस्थिति दर्ज नहीं हुई! कृपया फिर से ट्राई करें',
        'आपका ब्राउज़र GPS लोकेशन सपोर्ट नहीं करता। कृपया एडमिन डेस्क पर मोबाइल नंबर बताकर उपस्थिति दर्ज कराएं।'
      );
      return;
    }

    const onGeoFail = err => {
      if (err && err.code === 1) {
        onBlocked(
          'उपस्थिति दर्ज नहीं हुई! कृपया फिर से ट्राई करें',
          'आपके मोबाइल / ब्राउज़र में <strong>Location (GPS) Permission बंद</strong> है। कृपया ब्राउज़र में Location "Allow" करें व फोन की Location चालू करके फिर से ट्राई करें।'
        );
      } else {
        onBlocked(
          'उपस्थिति दर्ज नहीं हुई! कृपया फिर से ट्राई करें',
          'हॉल के अंदर GPS / नेटवर्क लोकेशन साफ़ नहीं मिल पाई। कृपया फोन की <strong>Location (High Accuracy) चालू</strong> करके 5 सेकंड रुकें और फिर से ट्राई करें।'
        );
      }
    };

    navigator.geolocation.getCurrentPosition(
      pos => finalize(pos.coords.latitude, pos.coords.longitude, 'GPS Verified'),
      err => {
        if (err && err.code === 1) {
          onGeoFail(err);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          pos => finalize(pos.coords.latitude, pos.coords.longitude, 'Network GPS Verified'),
          onGeoFail,
          { enableHighAccuracy: false, maximumAge: 15000, timeout: 8000 }
        );
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 8000 }
    );
  }

  async function handleAttUnregQuickSubmit(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const mobile = ($('attUnregMobile')?.value || '').replace(/\D/g, '').slice(-10);
    const name = ($('attUnregName')?.value || '').trim();
    const studio = ($('attUnregStudio')?.value || '').trim();
    const clientCity = ($('attUnregCity')?.value || '').trim();
    const address = ($('attUnregAddress')?.value || '').trim() || clientCity;
    const wsId = ($('attUnregWorkshopId')?.value || '').trim();
    const submitBtn = $('attUnregSubmitBtn');
    const defSubmitTxt = '✅ रजिस्ट्रेशन करें व उपस्थिति दर्ज करें';

    if (mobile.length !== 10) {
      showToast('कृपया सही 10 अंकों का मोबाइल नंबर भरें।');
      $('attUnregMobile')?.focus();
      return;
    }
    if (name.length < 2) {
      showToast('कृपया अपना पूरा नाम लिखें।');
      $('attUnregName')?.focus();
      return;
    }
    if (!clientCity) {
      showToast('कृपया अपने शहर का नाम लिखें।');
      $('attUnregCity')?.focus();
      return;
    }
    const ws = getWorkshopById(wsId) || getDefaultWorkshopForTodayAttendance(false);
    if (!ws) {
      showToast('कोई सक्रिय वर्कशॉप उपलब्ध नहीं मिली।');
      return;
    }

    const bizTypes = Array.from(document.querySelectorAll('.att-biz-chk:checked')).map(c => c.value);
    const businessType = bizTypes.join(', ') || 'Studio';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = '⏳ रजिस्ट्रेशन व उपस्थिति दर्ज हो रही है...';
    }

    let existing = findRegByMobileAndWorkshop(mobile, ws.id);
    if (existing) {
      if (name) existing.name = name;
      if (studio) existing.studio = studio;
      if (clientCity) existing.clientCity = clientCity;
      if (address) existing.address = address;
      existing.businessType = businessType;
      existing.businessTypes = bizTypes;
      await verifyLocationAndMarkAttendance(existing, ws, {
        directMode: canDirectMobileAttendance(),
        btnEl: submitBtn,
        defaultBtnTxt: defSubmitTxt,
        isNewCombined: true
      });
      return;
    }

    const todayIso = getTodayIsoLocal();
    const nowIso = new Date().toISOString();
    const mem = (db.members || []).find(m => String(m.mobile || '').replace(/\D/g, '').slice(-10) === mobile);
    const existingAny = findRegByMobile(mobile);
    const stateVal = (mem && mem.state) || (existingAny && existingAny.state) || 'CHHATTISGARH';

    const newReg = {
      id: nextId('REG', db.registrations),
      name,
      mobile,
      clientCity,
      state: stateVal,
      address,
      email: (mem && mem.email) || (existingAny && existingAny.email) || '',
      studio,
      businessType,
      businessTypes: bizTypes.length ? bizTypes : ['Studio'],
      businessOther: '',
      workshopId: ws.id,
      categoryId: ws.categoryId || (getWorkshopCategory(ws)?.id || ''),
      mode: ws.mode || 'Offline',
      city: ws.city || '',
      date: ws.date || todayIso,
      time: ws.time || '',
      userId: mobile,
      pin: (mem && mem.pin) || (existingAny && existingAny.pin) || gen4DigitPin(),
      status: 'Registered',
      attendanceMethod: '',
      checkinAt: '',
      purchased: false,
      finalAmount: 0,
      paidAmount: 0,
      balanceAmount: 0,
      payMode: '',
      dealerId: '',
      commissionAmount: 0,
      licenseKey: '',
      rescheduledFrom: '',
      dataSource: 'WORKSHOP REGISTRATION',
      sourceDetail: ws.id,
      note: 'उपस्थिति पेज से त्वरित रजिस्ट्रेशन व उपस्थिति',
      regDate: todayIso,
      createdAt: nowIso,
      updatedAt: nowIso
    };

    db.registrations.push(newReg);
    syncMembersFromRegistrations(db, true);
    if (_cloudFs) {
      try {
        await _cloudFs.collection('registrations').doc(String(newReg.id)).set(JSON.parse(JSON.stringify(newReg)), { merge: true });
        if (!_cloudKnownIds.registrations) _cloudKnownIds.registrations = new Set();
        _cloudKnownIds.registrations.add(String(newReg.id));
        clearPendingCloudId('registrations', String(newReg.id));
      } catch (cErr) {
        addPendingCloudIds('registrations', [newReg]);
      }
    }
    saveDB();

    await verifyLocationAndMarkAttendance(newReg, ws, {
      directMode: canDirectMobileAttendance(),
      btnEl: submitBtn,
      defaultBtnTxt: defSubmitTxt,
      isNewCombined: true
    });
  }

  async function performGeoCheckin(simulated) {
    const mobile = ($('geoCheckinMobile')?.value || '').replace(/\D/g, '');
    const resEl = $('geoCheckinResult');
    const btn = $('geoCheckinBtn');
    const directMode = canDirectMobileAttendance();
    const defaultBtnTxt = directMode
      ? '✔ उपस्थिति दर्ज करें (बिना लोकेशन)'
      : '📍 लोकेशन वेरिफाई कर उपस्थिति दर्ज करें';
    if (!resEl) return;
    resEl.classList.remove('hidden', 'alert-success', 'alert-danger', 'alert-warning', 'geo-res-big', 'is-success', 'is-error', 'is-loading');

    if (mobile.length !== 10) {
      hideAttUnregQuickBox();
      showAttendanceFailReason(
        'उपस्थिति दर्ज नहीं हुई! कृपया फिर से ट्राई करें',
        'कृपया सही <strong>10 अंकों का मोबाइल नंबर</strong> दर्ज करें।',
        btn,
        defaultBtnTxt
      );
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = directMode ? '⏳ जाँच हो रही है...' : '⏳ जाँच व लोकेशन सत्यापन...';
    }
    resEl.className = 'status-box geo-res-big is-loading';
    resEl.textContent = directMode
      ? '⏳ मोबाइल नंबर जाँचा जा रहा है...'
      : '📡 मोबाइल नंबर व लोकेशन जाँची जा रही है, कृपया रुकें...';

    await syncCloudRecordsForMobile(mobile);
    const todayIso = getTodayIsoLocal();
    const todayWs = getDefaultWorkshopForTodayAttendance(true);
    const reg = findRegByMobileForCheckin(mobile);
    const regWs = reg ? getWorkshopById(reg.workshopId) : null;
    const isOldPastOnly = !!(reg && todayWs && regWs && String(regWs.date || '') < todayIso);

    if (!reg || isOldPastOnly) {
      if (btn) {
        btn.disabled = false;
        btn.textContent = defaultBtnTxt;
      }
      const mem = (db.members || []).find(m => String(m.mobile || '').replace(/\D/g, '').slice(-10) === mobile) || reg;
      const customMsg = isOldPastOnly
        ? `⚠️ आपका मोबाइल नंबर (${mobile}) पुरानी वर्कशॉप में दर्ज है — आज की ${todayWs.city} वर्कशॉप में नहीं! नीचे नाम व विवरण जाँचकर आज के लिए रजिस्ट्रेशन व उपस्थिति एक साथ दर्ज करें।`
        : `⚠️ आपका मोबाइल नंबर (${mobile}) अभी रजिस्टर्ड नहीं है! कृपया नीचे अपना नाम व विवरण भरें — एक ही क्लिक में आपका रजिस्ट्रेशन और उपस्थिति दोनों दर्ज हो जाएँगी।`;
      openAttUnregQuickBox(mobile, mem, todayWs || getDefaultWorkshopForTodayAttendance(false), customMsg);
      return;
    }

    hideAttUnregQuickBox();
    if (!regWs) {
      showAttendanceFailReason('उपस्थिति दर्ज नहीं हुई!', 'वर्कशॉप विवरण नहीं मिल पाया। कृपया एडमिन से संपर्क करें।', btn, defaultBtnTxt);
      return;
    }

    await verifyLocationAndMarkAttendance(reg, regWs, {
      simulated: !!simulated,
      directMode,
      btnEl: btn,
      defaultBtnTxt,
      isNewCombined: false
    });
  }

  /* ==========================================================================
     MODALS: RESCHEDULE & SOFTWARE PURCHASE
     ========================================================================== */
  function openRescheduleModal(regId, defaultActionMode) {
    const reg = db.registrations.find(r => r.id === regId);
    if (!reg) return;
    $('reschedRegId').value = reg.id;
    $('reschedClientInfo').textContent = reg.name + ' (' + reg.mobile + ') — वर्तमान: ' + reg.city + ' ' + fmtDateIN(reg.date);
    const sel = $('reschedTargetWs');
    const otherList = sortedWorkshops(db.workshops.filter(w => w.id !== reg.workshopId));
    const sortedOther = otherList.filter(w => isWsUpcoming(w)).concat(otherList.filter(w => !isWsUpcoming(w)));
    sel.innerHTML = sortedOther.length
      ? sortedOther
        .map(w => {
          const already = !!findRegByMobileAndWorkshop(reg.mobile, w.id);
          return `<option value="${esc(w.id)}">${esc(fmtDateIN(w.date))} · ${esc(w.city)} (${esc(modeHindi(w.mode))})${already ? ' [पहले से दर्ज]' : ''}</option>`;
        })
        .join('')
      : '<option value="">कोई अन्य वर्कशॉप उपलब्ध नहीं</option>';
    setSelectedRadio('reschedActionMode', defaultActionMode || 'repeat');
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

  function populateItemSelectEl(selEl, preferredId) {
    if (!selEl) return getItemById(preferredId).id;
    const active = getActiveItemsList();
    const prev = preferredId || selEl.value || active[0].id;
    selEl.innerHTML = active
      .map(it => `<option value="${esc(it.id)}">${esc(it.name)}${it.code ? ' (' + esc(it.code) + ')' : ''}</option>`)
      .join('');
    const chosen = active.some(it => it.id === prev) ? prev : active[0].id;
    selEl.value = chosen;
    return chosen;
  }

  function renderDealerRateHintBox(hintEl, itemId, dealerId, targetAmountId, onApplyCallback) {
    if (!hintEl) return;
    if (!dealerId) {
      hintEl.classList.add('hidden');
      hintEl.innerHTML = '';
      return;
    }
    const item = getItemById(itemId);
    const eff = getEffectiveDealerPrice(item.id, dealerId);
    hintEl.classList.remove('hidden');
    hintEl.innerHTML =
      `🤝 डीलर प्राइस (${esc(item.name)}): <strong>${fmtMoney(eff.price)}</strong> ` +
      `<span class="badge ${eff.isCustom ? 'badge-amber' : 'badge-green'}">${eff.isCustom ? '⭐ पर्टिकुलर रेट' : 'कॉमन रेट'}</span> ` +
      `<button type="button" class="btn btn-sm btn-outline-blue" data-apply-dlr-price="${eff.price}" data-apply-target="${esc(targetAmountId)}" style="padding:2px 8px;font-size:11px;">⚡ डीलर प्राइस भरें</button>`;
    const applyBtn = hintEl.querySelector('[data-apply-dlr-price]');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        const tgt = $(targetAmountId);
        if (tgt) {
          tgt.value = eff.price;
          if (targetAmountId === 'dsAmount' && $('dsFirstPayAmount') && !$('dsAllowInst')?.checked) {
            $('dsFirstPayAmount').value = eff.price;
          }
          if (targetAmountId === 'purchFinalAmount' && $('purchFirstPayAmount') && !$('purchAllowInst')?.checked) {
            $('purchFirstPayAmount').value = eff.price;
          }
        }
        if (typeof onApplyCallback === 'function') onApplyCallback();
        showToast(`✔ डीलर प्राइस (${fmtMoney(eff.price)}) लागू किया गया।`);
      });
    }
  }

  function openPurchaseModal(regId) {
    const reg = db.registrations.find(r => r.id === regId);
    if (!reg) return;
    const chosenItemId = populateItemSelectEl($('purchItemId'), reg.itemId || selectedSoftwareItemId);
    const elig = getParticipantOfferEligibility(reg);
    const baseCalc = getPricingCalc(getPricingSourceForWs(reg.workshopId, chosenItemId));

    $('purchRegId').value = reg.id;
    $('purchClientInfo').textContent = reg.name + ' (' + reg.mobile + ') — ' + reg.clientCity;
    $('purchApplyWorkshopOffer').checked = baseCalc.offerEnabled;

    if ($('purchEarlyLabel')) {
      $('purchEarlyLabel').textContent =
        `ऑफर 3: ${baseCalc.offerEarlyTitle} (प्रथम ${baseCalc.offerEarlyCount} को ${formatOfferRate(baseCalc.offerEarlyType, baseCalc.offerEarlyValue)})` +
        (elig.earlyEligible ? ` ✔ पात्र (रैंक #${elig.entryRank})` : elig.entryRank ? ` (रैंक #${elig.entryRank})` : ' (उपस्थिति बाकी)');
    }
    if ($('purchFirstBookLabel')) {
      $('purchFirstBookLabel').textContent =
        `ऑफर 4: ${baseCalc.offerFirstBookTitle} (प्रथम ${baseCalc.offerFirstBookCount} को ${formatOfferRate(baseCalc.offerFirstBookType, baseCalc.offerFirstBookValue)})` +
        (elig.firstBookEligible ? ` ✔ पात्र (बुकिंग #${elig.bookingRank})` : ` (बुकिंग #${elig.bookingRank})`);
    }
    const noteEl = $('purchAutoEligNote');
    if (noteEl) {
      noteEl.textContent = elig.note || 'नियम: ऑफर 3 व 4 में से केवल एक ही बोनस लागू होगा।';
      noteEl.classList.toggle('hidden', !elig.note);
    }

    setSelectedRadio('purchBonusChoice', elig.recommendedBonus);

    const dlrSel = $('purchDealerId');
    dlrSel.innerHTML =
      '<option value="">डायरेक्ट कंपनी सेल (कोई डीलर नहीं)</option>' +
      db.dealers.map(d => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.city)})</option>`).join('');
    dlrSel.value = reg.dealerId || '';

    const calc = getPricingCalc(getPricingSourceForWs(reg.workshopId, chosenItemId), {
      applyOffer1: $('purchApplyWorkshopOffer').checked,
      bonusChoice: getSelectedRadio('purchBonusChoice')
    });
    const defPricing = getPricingSourceForWs(reg.workshopId, chosenItemId);
    const canManageInst = hasPermission('manage_installments');
    if ($('purchAllowInst')) {
      $('purchAllowInst').checked = reg.allowInstallment !== undefined ? !!reg.allowInstallment : defPricing.allowInstallment !== false;
      $('purchAllowInst').disabled = !canManageInst;
    }
    if ($('purchInstCount')) {
      $('purchInstCount').value = reg.installmentCount || defPricing.installmentCount || 2;
      $('purchInstCount').disabled = !canManageInst;
    }
    if ($('purchInstDuration')) {
      $('purchInstDuration').value = reg.installmentDurationDays || defPricing.installmentDurationDays || 30;
      $('purchInstDuration').disabled = !canManageInst;
    }

    const initTotal = reg.purchased && reg.finalAmount ? reg.finalAmount : calc.finalPrice;
    $('purchFinalAmount').value = initTotal;
    if ($('purchFirstPayAmount')) {
      $('purchFirstPayAmount').value = reg.purchased && reg.paidAmount !== undefined ? reg.paidAmount : initTotal;
    }
    $('purchPayMode').value = reg.payMode || 'UPI';
    $('purchLicenseKey').value = reg.licenseKey || 'SD-AI-' + new Date().getFullYear() + '-' + gen4DigitPin();
    syncPurchaseModalPreview(false);
    $('purchaseModal')?.classList.remove('hidden');
  }

  let _bnContext = { attended: false, registered: false, offerWindowOk: false, reg: null, wsId: 'global', itemId: 'ITM-1', calc: null };
  let _bnRedirectTimer = null;

  function openBookNowModal(wsIdOverride) {
    clearTimeout(_bnRedirectTimer);
    const selWs = wsIdOverride || ($('swPricingWsSelect')?.value) || 'global';
    const selItem = selectedSoftwareItemId || ($('swPricingItemSelect')?.value) || getActiveItemsList()[0].id;
    _bnContext.wsId = selWs;
    _bnContext.itemId = selItem;

    $('bnReceiptPanel')?.classList.add('hidden');
    if ($('bnReceiptPanel')) $('bnReceiptPanel').innerHTML = '';
    $('bnRegRequiredBox')?.classList.add('hidden');
    $('bookNowForm')?.reset();
    populateItemSelectEl($('bnItemId'), selItem);
    if ($('bnTokenAmount')) $('bnTokenAmount').value = 1000;
    if ($('bnPayMode')) $('bnPayMode').value = 'UPI';

    const canManageInst = hasPermission('manage_installments');
    const defPricing = getPricingSourceForWs(selWs, selItem);
    if ($('bnAllowInst')) {
      $('bnAllowInst').checked = defPricing.allowInstallment !== false;
      $('bnAllowInst').disabled = !canManageInst;
    }
    if ($('bnInstCount')) {
      $('bnInstCount').value = defPricing.installmentCount || 2;
      $('bnInstCount').disabled = !canManageInst;
    }
    if ($('bnInstDuration')) {
      $('bnInstDuration').value = defPricing.installmentDurationDays || 30;
      $('bnInstDuration').disabled = !canManageInst;
    }
    if ($('bnInstPermNote')) {
      $('bnInstPermNote').textContent = canManageInst
        ? '✔ एडमिन/डीलर मोड: आप इंस्टॉलमेंट नियम बदल सकते हैं।'
        : '🔒 इंस्टॉलमेंट नियम एडमिन/डीलर द्वारा निर्धारित हैं।';
    }

    const adminPicker = $('bnAdminRegPickerWrap');
    const adminSel = $('bnAdminRegSelect');
    const isPrivileged = !!(session && (isAdminOrSuper(session.role) || session.role === 'Dealer'));
    if (adminPicker && adminSel) {
      adminPicker.classList.toggle('hidden', !isPrivileged);
      if (isPrivileged) {
        adminSel.innerHTML =
          '<option value="">-- रजिस्टर्ड क्लाइंट चुनें या नीचे मोबाइल डालें --</option>' +
          (db.registrations || [])
            .map(r => `<option value="${esc(r.mobile)}">${esc(r.name)} (${esc(r.mobile)}) · ${esc(r.city)} ${esc(fmtDateIN(r.date))} [${esc(r.status)}]</option>`)
            .join('');
      }
    }

    let initialMobile = '';
    if (session && session.role === 'End User') {
      const euReg = (db.registrations || []).find(r => r.id === session.regId || r.mobile === session.mobile);
      if (euReg) initialMobile = euReg.mobile || '';
    }
    if ($('bnGateMobile')) $('bnGateMobile').value = initialMobile;
    if ($('bnLookupMobile')) $('bnLookupMobile').value = initialMobile;
    if ($('bnClientMobile')) $('bnClientMobile').value = initialMobile;

    const hasVerifiedInit = !!(initialMobile && findRegByMobile(initialMobile));
    $('bnRegGatePanel')?.classList.toggle('hidden', hasVerifiedInit);
    $('bookNowForm')?.classList.toggle('hidden', !hasVerifiedInit);

    evaluateBookNowAttendance();
    $('bookNowModal')?.classList.remove('hidden');
    if (!hasVerifiedInit) {
      setTimeout(() => $('bnGateMobile')?.focus(), 80);
    }
  }

  function redirectToOnlineRegistrationWithMsg(mob) {
    clearTimeout(_bnRedirectTimer);
    $('bookNowModal')?.classList.add('hidden');
    navigateTo('registration');
    $('regBookNoticeBanner')?.classList.remove('hidden');
    if ($('regMobile') && /^\d{10}$/.test(mob || '')) {
      $('regMobile').value = mob;
      validateMobileLive();
    }
    setTimeout(() => $('regName')?.focus(), 80);
  }

  async function checkRegistrationGateAndProceed() {
    const mob = String($('bnGateMobile')?.value || '').replace(/\D/g, '').slice(0, 10);
    if ($('bnGateMobile')) $('bnGateMobile').value = mob;
    if (!/^\d{10}$/.test(mob)) {
      showToast('कृपया 10 अंकों का मोबाइल नंबर डालकर रजिस्ट्रेशन जांचें।');
      $('bnGateMobile')?.focus();
      return;
    }
    await syncCloudRecordsForMobile(mob);
    const reg = findRegByMobile(mob);
    if (!reg) {
      $('bnRegRequiredBox')?.classList.remove('hidden');
      showToast('⚠️ आपका रजिस्ट्रेशन नहीं हुआ है, कृपया रजिस्ट्रेशन करें!', 4500);
      clearTimeout(_bnRedirectTimer);
      _bnRedirectTimer = setTimeout(() => {
        redirectToOnlineRegistrationWithMsg(mob);
      }, 1400);
      return;
    }

    clearTimeout(_bnRedirectTimer);
    $('bnRegRequiredBox')?.classList.add('hidden');
    $('bnRegGatePanel')?.classList.add('hidden');
    $('bookNowForm')?.classList.remove('hidden');
    if ($('bnLookupMobile')) $('bnLookupMobile').value = mob;
    evaluateBookNowAttendance();
    showToast('✔ आपका रजिस्ट्रेशन सत्यापित हो गया है!');
  }

  function evaluateBookNowAttendance() {
    const cleanMob = String($('bnLookupMobile')?.value || '').replace(/\D/g, '');
    let matchedReg = null;
    let alreadyPurchasedOrPendingMsg = '';
    if (/^\d{10}$/.test(cleanMob)) {
      const matches = (db.registrations || []).filter(r => String(r.mobile || '').trim() === cleanMob);
      matchedReg = matches.find(r => r.status === 'Attended') || matches[0] || (db.members || []).find(m => String(m.mobile || '').trim() === cleanMob) || null;
      const boughtMatch = matches.find(r => !!r.purchased);
      const pendingTb = (db.tokenBookings || []).find(b => String(b.mobile || '').trim() === cleanMob && b.status === 'Pending Approval');
      if (boughtMatch) {
        alreadyPurchasedOrPendingMsg = `✔ आप पहले से सॉफ्टवेयर खरीद चुके हैं (लाइसेंस: ${boughtMatch.licenseKey || 'सक्रिय'} | भुगतान: ${fmtMoney(boughtMatch.paidAmount || boughtMatch.finalAmount)}) — कृपया बकाया किस्त या पास देखने के लिए "मेरा पोर्टल" खोलें।`;
      } else if (pendingTb) {
        alreadyPurchasedOrPendingMsg = `⏳ आपकी बुकिंग (${pendingTb.id} · ${fmtMoney(pendingTb.tokenAmount)} · UTR: ${pendingTb.utrNo || '-'}) पहले से एडमिन वेरिफिकेशन हेतु दर्ज है।`;
      }
    }

    const isRegistered = !!matchedReg;
    const winCheck = isRegistered ? isWorkshopDayOfferValid(matchedReg) : { valid: false, reason: 'not_registered' };
    const isAttended = !!(matchedReg && matchedReg.status === 'Attended');
    const offerWindowOk = winCheck.valid;

    _bnContext.registered = isRegistered;
    _bnContext.attended = isAttended;
    _bnContext.offerWindowOk = offerWindowOk;
    _bnContext.reg = matchedReg;
    _bnContext.alreadyBlocked = !!alreadyPurchasedOrPendingMsg;

    if (matchedReg) {
      if ($('bnClientName')) $('bnClientName').value = matchedReg.name || '';
      if ($('bnClientMobile')) $('bnClientMobile').value = matchedReg.mobile || '';
      if ($('bnClientCity')) $('bnClientCity').value = matchedReg.clientCity || matchedReg.city || '';
    } else {
      if ($('bnClientName')) $('bnClientName').value = '';
      if ($('bnClientMobile')) $('bnClientMobile').value = cleanMob || '';
      if ($('bnClientCity')) $('bnClientCity').value = '';
    }

    const dupBoughtEl = $('bnAlreadyBoughtAlert');
    if (dupBoughtEl) {
      if (alreadyPurchasedOrPendingMsg) {
        dupBoughtEl.innerHTML = `<div class="bn-alert-title">⚠️ दोबारा बुकिंग आवश्यक नहीं है</div><div class="bn-alert-msg">${esc(alreadyPurchasedOrPendingMsg)}</div>`;
        dupBoughtEl.classList.remove('hidden');
      } else {
        dupBoughtEl.classList.add('hidden');
        dupBoughtEl.innerHTML = '';
      }
    }

    $('bnRegRequiredBox')?.classList.toggle('hidden', isRegistered);
    if ($('bnConfirmSubmitBtn')) {
      $('bnConfirmSubmitBtn').disabled = !isRegistered || !!alreadyPurchasedOrPendingMsg;
    }

    const activeItemId = $('bnItemId')?.value || _bnContext.itemId || getActiveItemsList()[0].id;
    _bnContext.itemId = activeItemId;
    const wsPricing = matchedReg ? getPricingSourceForWs(matchedReg.workshopId, activeItemId) : getPricingSourceForWs(_bnContext.wsId, activeItemId);
    const baseCalc = getPricingCalc(wsPricing);

    const absentBox = $('bnAbsentAlertBox');
    const attendedBox = $('bnAttendedAlertBox');
    const bonusGrp = $('bnBonusSelectGroup');
    const headline = $('bnOfferStatusHeadline');
    const goAttBtn = $('bnGoAttendanceBtn');

    if (offerWindowOk && matchedReg) {
      absentBox?.classList.add('hidden');
      attendedBox?.classList.remove('hidden');
      const ws = getWorkshopById(matchedReg.workshopId);
      if ($('bnAttendedInfoText')) {
        $('bnAttendedInfoText').innerHTML =
          `✅ <strong>उपस्थिति सत्यापित:</strong> ${esc(matchedReg.name)} (${esc(matchedReg.mobile)}) — ${esc(ws ? ws.city + ' ' + fmtDateIN(ws.date) : matchedReg.city)}।<br>` +
          `🎉 आज रात 12:00 बजे तक <strong>वर्कशॉप डे स्पेशल ऑफर</strong> लागू है!`;
      }
      const elig = getParticipantOfferEligibility(matchedReg);
      if (bonusGrp) {
        bonusGrp.classList.toggle('hidden', !(baseCalc.offerEnabled && (baseCalc.offerEarlyEnabled || baseCalc.offerFirstBookEnabled)));
      }
      if ($('bnEarlyLabel')) {
        $('bnEarlyLabel').textContent =
          `ऑफर 3: ${baseCalc.offerEarlyTitle} (${formatOfferRate(baseCalc.offerEarlyType, baseCalc.offerEarlyValue)})` +
          (elig.earlyEligible ? ` ✔ पात्र (रैंक #${elig.entryRank})` : elig.entryRank ? ` (रैंक #${elig.entryRank})` : '');
      }
      if ($('bnFirstBookLabel')) {
        $('bnFirstBookLabel').textContent =
          `ऑफर 4: ${baseCalc.offerFirstBookTitle} (${formatOfferRate(baseCalc.offerFirstBookType, baseCalc.offerFirstBookValue)})` +
          (elig.firstBookEligible ? ` ✔ पात्र (बुकिंग #${elig.bookingRank})` : ` (बुकिंग #${elig.bookingRank})`);
      }
      setSelectedRadio('bnBonusChoice', elig.recommendedBonus || 'none');
    } else {
      attendedBox?.classList.add('hidden');
      absentBox?.classList.remove('hidden');
      bonusGrp?.classList.add('hidden');
      setSelectedRadio('bnBonusChoice', 'none');
      if (headline) {
        if (!isRegistered) {
          headline.textContent = 'बुकिंग से पहले कृपया ऑनलाइन रजिस्ट्रेशन करें। (रजिस्ट्रेशन के बाद ही बुकिंग व उपस्थिति संभव है)';
        } else if (isAttended && winCheck.reason === 'expired_or_wrong_day') {
          headline.textContent = baseCalc.offer1Enabled
            ? `वर्कशॉप डे स्पेशल ऑफर केवल वर्कशॉप दिनांक (${fmtDateIN(winCheck.wsDate)}) को रात 12:00 बजे तक मान्य था — अभी केवल ${baseCalc.discPct}% लॉन्चिंग ऑफर (${fmtMoney(baseCalc.afterDisc)}) लागू है।`
            : `वर्कशॉप डे स्पेशल ऑफर केवल वर्कशॉप दिनांक (${fmtDateIN(winCheck.wsDate)}) को रात 12:00 बजे तक मान्य था — अभी स्टैंडर्ड रेट (${fmtMoney(baseCalc.afterDisc)}) लागू है।`;
        } else {
          headline.textContent = 'वर्कशॉप डे स्पेशल ऑफर प्राप्त करने के लिए कृपया अपनी उपस्थिति दर्ज करें।';
        }
      }
      if (goAttBtn) {
        goAttBtn.classList.toggle('hidden', !isRegistered || isAttended);
      }
    }

    syncBookNowPriceAndUpi();
  }

  function syncBookNowPriceAndUpi() {
    const activeItemId = $('bnItemId')?.value || _bnContext.itemId || getActiveItemsList()[0].id;
    _bnContext.itemId = activeItemId;
    const activeItem = getItemById(activeItemId);
    const wsPricing = _bnContext.reg
      ? getPricingSourceForWs(_bnContext.reg.workshopId, activeItemId)
      : getPricingSourceForWs(_bnContext.wsId, activeItemId);
    const calc = getPricingCalc(wsPricing, {
      applyOffer1: _bnContext.offerWindowOk,
      bonusChoice: _bnContext.offerWindowOk ? getSelectedRadio('bnBonusChoice') : 'none'
    });
    _bnContext.calc = calc;

    const payableTotal = Math.round(_bnContext.offerWindowOk ? calc.finalPrice : calc.afterDisc);
    const allowInst = !!$('bnAllowInst')?.checked;
    const instCount = Math.max(1, Math.min(12, Number($('bnInstCount')?.value) || 2));
    const instDur = Math.max(1, Math.min(365, Number($('bnInstDuration')?.value) || 30));

    const tokInp = $('bnTokenAmount');
    if (!allowInst && tokInp) {
      tokInp.value = payableTotal;
    }
    if ($('bnInstCount')) $('bnInstCount').disabled = !hasPermission('manage_installments') || !allowInst;
    if ($('bnInstDuration')) $('bnInstDuration').disabled = !hasPermission('manage_installments') || !allowInst;

    const tokAmt = Math.min(payableTotal, Math.max(0, Number(tokInp?.value) || 0));
    const schedInfo = computeInstallmentSchedule(payableTotal, tokAmt, allowInst, instCount, instDur, getTodayIsoLocal());

    if ($('bnBalanceDisplay')) {
      $('bnBalanceDisplay').textContent = `Rs. ${schedInfo.balance}/-`;
    }
    if ($('bnInstallmentDueLines')) {
      $('bnInstallmentDueLines').innerHTML = schedInfo.schedule.length
        ? schedInfo.schedule
          .map(it => {
            const p = String(it.dueDate || '').split('-');
            const shortDt = p.length === 3 ? `${p[2]}-${p[1]}-${p[0].slice(2)}` : it.dueDate;
            return `<div class="bn-due-item"><span>${esc(it.label)} (${it.daysOffset}d) ${esc(shortDt)}</span><span>₹${it.amount}/-</span></div>`;
          })
          .join('')
        : '<div class="muted-note" style="font-size:11px;">कोई शेष किस्त बाकी नहीं।</div>';
    }

    if ($('bnPriceSummaryCard')) {
      const offerRowsHtml = _bnContext.offerWindowOk && calc.offerEnabled
        ? `
            <div class="ps-dash-line" style="width:100%;margin:6px 0;"></div>
            <div class="ps-row"><div class="ps-label-norm"><strong>ऑफर - 02</strong> ${esc(calc.offerTitle)}</div><div class="ps-right-col">- ${Math.round(calc.extraAmt)}/-</div></div>
            ${calc.chosenBonusAmt > 0 ? `<div class="ps-row"><div class="ps-label-norm">${esc(calc.chosenBonusLabel)}</div><div class="ps-right-col">- ${Math.round(calc.chosenBonusAmt)}/-</div></div>` : ''}
          `
        : '';
      $('bnPriceSummaryCard').innerHTML = `
          <div class="ps-row" style="margin-bottom:4px;">
            <div class="ps-label-strong">📦 आइटम / मॉडल</div>
            <div class="ps-right-col">${esc(activeItem.name)}</div>
          </div>
          ${calc.mrpEnabled !== false ? `
          <div class="ps-row">
            <div class="ps-label-strong">SOFTWARE MRP</div>
            <div class="ps-right-col">Rs. ${Math.round(calc.mrp)}/-</div>
          </div>` : ''}
          ${calc.offer1Enabled ? `
          <div class="ps-row">
            <div class="ps-label-norm"><strong>ऑफर 1:</strong> ${esc(calc.discountName)} (${calc.discPct}%) ${calc.discountBadge ? `<span class="ps-tag-red">${esc(calc.discountBadge)}</span>` : ''}</div>
            <div class="ps-right-col"><span class="ps-save-red">बचत</span> Rs. ${Math.round(calc.discAmt)}/-</div>
          </div>` : `
          <div class="ps-row">
            <div class="ps-label-norm"><strong>ऑफर 1:</strong> ${esc(calc.discountName)}</div>
            <div class="ps-right-col muted-note">${calc.mrpEnabled !== false ? 'बंद (पूर्ण MRP लागू)' : 'बंद (स्टैंडर्ड कीमत लागू)'}</div>
          </div>`}
          <div class="ps-dash-line"></div>
          <div class="ps-row">
            <div class="ps-label-strong">TOTAL PRICE</div>
            <div class="ps-right-col">Rs. ${Math.round(calc.afterDisc)}/-</div>
          </div>
          ${offerRowsHtml}
          <div class="ps-dash-line" style="width:190px;margin-top:8px;"></div>
          <div class="ps-row">
            <div class="ps-label-strong">${_bnContext.offerWindowOk ? 'वर्कशॉप फाइनल प्राइस (ऑफर सहित)' : 'वर्कशॉप फाइनल प्राइस (बिना वर्कशॉप ऑफर)'}</div>
            <div class="ps-right-col" style="font-size:16px;color:#b91c1c;">Rs. ${payableTotal}/-</div>
          </div>
        `;
    }

    const mode = $('bnPayMode')?.value || 'UPI';
    const upiBox = $('bnUpiPaymentBox');
    if (upiBox) {
      upiBox.classList.toggle('hidden', mode === 'CASH');
    }
    if ($('bnUpiMetaBlock')) {
      $('bnUpiMetaBlock').classList.toggle('hidden', mode !== 'UPI');
    }
    const upiId = (db.settings && db.settings.upiId) || '9111999801@ybl';
    if ($('bnUpiIdCode')) $('bnUpiIdCode').textContent = upiId;
    const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('ANSH COLOR LAB SD ALBUM')}&am=${encodeURIComponent(tokAmt)}&cu=INR&tn=${encodeURIComponent('AI Power Album Token Money')}`;
    if ($('bnUpiPayLink')) {
      $('bnUpiPayLink').href = upiUrl;
    }
    if (mode === 'UPI' && $('bnUpiQrCanvas')) {
      drawQrToCanvas($('bnUpiQrCanvas'), upiUrl, 136, 2);
      if ($('bnUpiQrAmtHint')) $('bnUpiQrAmtHint').textContent = 'स्कैन करें: ₹' + tokAmt + '/-';
    }
  }

  function renderInstSchedulePreview(targetId, total, upfront, allowInst, count, dur) {
    const box = $(targetId);
    if (!box) return;
    const info = computeInstallmentSchedule(total, upfront, allowInst, count, dur, getTodayIsoLocal());
    if (!allowInst || info.balance <= 0) {
      box.innerHTML = info.balance === 0 ? '<span class="badge badge-green">पूरा भुगतान (कोई बकाया किस्त नहीं)</span>' : '<span class="badge badge-red">इंस्टॉलमेंट बंद — पूरा भुगतान आवश्यक</span>';
      return;
    }
    box.innerHTML =
      `<strong>शेष बकाया: ${fmtMoney(info.balance)}</strong> · ${info.schedule.map(it => `${it.label} (${fmtDateIN(it.dueDate)}): <strong>${fmtMoney(it.amount)}</strong>`).join(' | ')}`;
  }

  function syncPurchaseModalPreview(recalcAmount) {
    const reg = db.registrations.find(r => r.id === $('purchRegId')?.value) || null;
    const itemId = $('purchItemId')?.value || getActiveItemsList()[0].id;
    const calc = getPricingCalc(getPricingSourceForWs(reg ? reg.workshopId : 'global', itemId), {
      applyOffer1: !!$('purchApplyWorkshopOffer')?.checked,
      bonusChoice: getSelectedRadio('purchBonusChoice')
    });
    if (recalcAmount && $('purchFinalAmount')) {
      $('purchFinalAmount').value = calc.finalPrice;
      if ($('purchFirstPayAmount') && !$('purchAllowInst')?.checked) {
        $('purchFirstPayAmount').value = calc.finalPrice;
      }
    }
    if ($('purchPriceSummary')) {
      const o1Txt = calc.offer1Enabled ? `${esc(calc.discountName)} (${calc.discPct}%): ${fmtMoney(calc.afterDisc)}` : 'ऑफर 1 बंद';
      $('purchPriceSummary').innerHTML =
        `${calc.mrpEnabled !== false ? `MRP: ${fmtMoney(calc.mrp)} · ` : ''}${o1Txt}` +
        (calc.extraAmt > 0 ? ` · ऑफर 2 (-${fmtMoney(calc.extraAmt)}): ${fmtMoney(calc.workshopFinal)}` : '') +
        (calc.chosenBonusAmt > 0 ? ` · ${esc(calc.chosenBonusLabel)} (-${fmtMoney(calc.chosenBonusAmt)})` : '') +
        ` · एंड यूज़र सुझाव मूल्य: <strong>${fmtMoney(calc.finalPrice)}</strong>`;
    }
    const amt = Number($('purchFinalAmount')?.value) || 0;
    const allowInst = !!$('purchAllowInst')?.checked;
    if (!allowInst && $('purchFirstPayAmount')) $('purchFirstPayAmount').value = amt;
    const firstPay = Number($('purchFirstPayAmount')?.value) || 0;
    renderInstSchedulePreview(
      'purchSchedulePreview',
      amt,
      firstPay,
      allowInst,
      $('purchInstCount')?.value,
      $('purchInstDuration')?.value
    );

    const dlrId = $('purchDealerId')?.value || '';
    renderDealerRateHintBox($('purchDealerRateHint'), itemId, dlrId, 'purchFinalAmount', () => syncPurchaseModalPreview(false));
    const comm = computeDealerCommission(dlrId, amt);
    if ($('purchDealerCommPreview')) {
      $('purchDealerCommPreview').value = comm;
    }
  }

  function syncDirectSalePricing(recalcAmount) {
    const reg = db.registrations.find(r => r.id === $('dsRegId')?.value) || null;
    const itemId = $('dsItemId')?.value || getActiveItemsList()[0].id;
    const elig = getParticipantOfferEligibility(reg);
    const wsPricing = getPricingSourceForWs(reg ? reg.workshopId : 'global', itemId);
    const baseCalc = getPricingCalc(wsPricing);

    if ($('dsEarlyLabel')) {
      $('dsEarlyLabel').textContent =
        `ऑफर 3: ${baseCalc.offerEarlyTitle} (${formatOfferRate(baseCalc.offerEarlyType, baseCalc.offerEarlyValue)})` +
        (elig.earlyEligible ? ` ✔ पात्र (रैंक #${elig.entryRank})` : '');
    }
    if ($('dsFirstBookLabel')) {
      $('dsFirstBookLabel').textContent =
        `ऑफर 4: ${baseCalc.offerFirstBookTitle} (${formatOfferRate(baseCalc.offerFirstBookType, baseCalc.offerFirstBookValue)})` +
        (elig.firstBookEligible ? ` ✔ पात्र (बुकिंग #${elig.bookingRank})` : '');
    }
    const noteEl = $('dsAutoEligNote');
    if (noteEl) {
      noteEl.textContent = elig.note || '';
      noteEl.classList.toggle('hidden', !elig.note);
    }

    if (recalcAmount === 'auto') {
      setSelectedRadio('dsBonusChoice', elig.recommendedBonus);
      const canManageInst = hasPermission('manage_installments');
      if ($('dsAllowInst')) {
        $('dsAllowInst').checked = baseCalc.allowInstallment !== false;
        $('dsAllowInst').disabled = !canManageInst;
      }
      if ($('dsInstCount')) {
        $('dsInstCount').value = baseCalc.installmentCount || 2;
        $('dsInstCount').disabled = !canManageInst;
      }
      if ($('dsInstDuration')) {
        $('dsInstDuration').value = baseCalc.installmentDurationDays || 30;
        $('dsInstDuration').disabled = !canManageInst;
      }
    }

    const calc = getPricingCalc(wsPricing, {
      applyOffer1: !!$('dsApplyOffer')?.checked,
      bonusChoice: getSelectedRadio('dsBonusChoice')
    });
    if (recalcAmount && $('dsAmount')) {
      $('dsAmount').value = calc.finalPrice;
      if (recalcAmount === 'auto' && $('dsFirstPayAmount')) $('dsFirstPayAmount').value = calc.finalPrice;
    }
    const tot = Number($('dsAmount')?.value) || 0;
    const allowInst = !!$('dsAllowInst')?.checked;
    if (!allowInst && $('dsFirstPayAmount')) $('dsFirstPayAmount').value = tot;
    const firstPay = Number($('dsFirstPayAmount')?.value) || 0;
    renderInstSchedulePreview('dsSchedulePreview', tot, firstPay, allowInst, $('dsInstCount')?.value, $('dsInstDuration')?.value);
    const dlrId = $('dsDealerId')?.value || '';
    renderDealerRateHintBox($('dsDealerRateHint'), itemId, dlrId, 'dsAmount', () => syncDirectSalePricing(false));
    if ($('dsPriceBreakdown')) {
      const o1Txt = calc.offer1Enabled ? `${esc(calc.discountName)} (${calc.discPct}%): ${fmtMoney(calc.afterDisc)}` : 'ऑफर 1 बंद';
      $('dsPriceBreakdown').innerHTML =
        `${calc.mrpEnabled !== false ? `MRP: ${fmtMoney(calc.mrp)} · ` : ''}${o1Txt}` +
        (calc.extraAmt > 0 ? ` · ऑफर 2: -${fmtMoney(calc.extraAmt)}` : '') +
        (calc.chosenBonusAmt > 0 ? ` · बोनस: -${fmtMoney(calc.chosenBonusAmt)}` : '') +
        ` · एंड यूज़र देय मूल्य: <strong>${fmtMoney(calc.finalPrice)}</strong>`;
    }
  }

  /* ==========================================================================
     TRANSACTIONS (SALE, RECEIVED/PAID, EXPENSES, STAFF PAYMENT)
     ========================================================================== */
  function setSelectValueSafe(selEl, val, fallbackLabel) {
    if (!selEl) return;
    const v = val || '';
    if (v && !Array.from(selEl.options).some(o => o.value === v)) {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = fallbackLabel || v;
      selEl.appendChild(opt);
    }
    if (v) selEl.value = v;
  }

  function resetDirectSaleForm() {
    if ($('editSaleRegId')) $('editSaleRegId').value = '';
    if ($('saleFormHeading')) $('saleFormHeading').textContent = '💳 नई सॉफ्टवेयर सेल दर्ज करें';
    if ($('directSaleSubmitBtn')) $('directSaleSubmitBtn').textContent = '💾 सेल सेव करें';
    $('resetDirectSaleBtn')?.classList.add('hidden');
    if ($('dsLicenseKey')) $('dsLicenseKey').value = 'SD-AI-2026-' + gen4DigitPin();
    renderTxSaleView();
  }

  function loadSaleIntoForm(regId) {
    const r = (db.registrations || []).find(x => x.id === regId);
    if (!r) return;
    renderTxSaleView();
    if ($('editSaleRegId')) $('editSaleRegId').value = r.id;
    if ($('saleFormHeading')) $('saleFormHeading').textContent = 'सॉफ्टवेयर सेल एडिट करें (' + r.id + ')';
    if ($('directSaleSubmitBtn')) $('directSaleSubmitBtn').textContent = '💾 सेल बदलाव अपडेट करें';
    $('resetDirectSaleBtn')?.classList.remove('hidden');

    setSelectValueSafe($('dsRegId'), r.id, `${r.name} (${r.mobile}) — ${r.city}`);
    populateItemSelectEl($('dsItemId'), r.itemId);
    if ($('dsDealerId')) $('dsDealerId').value = r.dealerId || '';
    if ($('dsAmount')) $('dsAmount').value = Number(r.finalAmount) || 0;
    setSelectValueSafe($('dsPayMode'), r.payMode || 'UPI', r.payMode || 'UPI');
    if ($('dsLicenseKey')) $('dsLicenseKey').value = r.licenseKey || '';
    const allowInst = !!r.allowInstallment || (Array.isArray(r.installmentSchedule) && r.installmentSchedule.length > 0);
    if ($('dsAllowInst')) $('dsAllowInst').checked = allowInst;
    if ($('dsInstCount')) $('dsInstCount').value = r.installmentCount || (r.installmentSchedule ? r.installmentSchedule.length : 2) || 2;
    if ($('dsInstDuration')) $('dsInstDuration').value = r.installmentDurationDays || 30;
    if ($('dsFirstPayAmount')) {
      $('dsFirstPayAmount').value = r.paidAmount !== undefined ? Number(r.paidAmount) : Number(r.finalAmount) || 0;
    }
    renderInstSchedulePreview(
      'dsSchedulePreview',
      Number($('dsAmount')?.value) || 0,
      Number($('dsFirstPayAmount')?.value) || 0,
      allowInst,
      $('dsInstCount')?.value,
      $('dsInstDuration')?.value
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderTxSaleView() {
    const regSel = $('dsRegId');
    const dlrSel = $('dsDealerId');
    const chosenItemId = populateItemSelectEl($('dsItemId'), $('dsItemId')?.value);
    const calc = getPricingCalc(getPricingSourceForWs('global', chosenItemId));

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
      if (isDealerPartnerSession()) dlrSel.value = session.id;
    }
    if ($('dsApplyOffer')) $('dsApplyOffer').checked = calc.offerEnabled;
    if ($('dsLicenseKey') && !$('dsLicenseKey').value) {
      $('dsLicenseKey').value = 'SD-AI-2026-' + gen4DigitPin();
    }
    syncDirectSalePricing('auto');

    const wrap = $('directSaleTableWrap');
    if (!wrap) return;
    let sold = db.registrations.filter(r => r.purchased);
    if (isDealerPartnerSession()) {
      sold = sold.filter(r => r.dealerId === session.id);
    }
    wrap.innerHTML = sold.length
      ? `<table class="data-table"><thead><tr><th>ग्राहक</th><th>राशि</th><th>मोड</th><th>लाइसेंस Key</th><th>डीलर / कमीशन</th><th>एक्शन</th></tr></thead><tbody>
          ${sold
        .map(r => {
          const d = db.dealers.find(x => x.id === r.dealerId);
          return `<tr>
                <td><strong>${esc(r.name)}</strong>${r.itemName ? `<br><span class="badge badge-blue">${esc(r.itemName)}</span>` : ''}<br><span class="muted-note">${esc(r.mobile)}</span></td>
                <td><strong>${fmtMoney(r.finalAmount)}</strong></td>
                <td>${esc(r.payMode || '-')}</td>
                <td><code>${esc(r.licenseKey || '-')}</code></td>
                <td>${d ? esc(d.name) + ' (' + fmtMoney(r.commissionAmount) + ')' : 'डायरेक्ट कंपनी'}</td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-sale="${esc(r.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-sale="${esc(r.id)}">🗑️ डिलीट</button>
                </td>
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

  function resetMoneyTxForm() {
    if ($('editMoneyTxId')) $('editMoneyTxId').value = '';
    if ($('moneyTxFormHeading')) $('moneyTxFormHeading').textContent = '💰 डीलर / प्रमोटर लेनदेन एंट्री';
    if ($('moneyTxSubmitBtn')) $('moneyTxSubmitBtn').textContent = '💾 लेनदेन सेव करें';
    $('resetMoneyTxFormBtn')?.classList.add('hidden');
    $('moneyTxForm')?.reset();
    populateLedgerParties();
    if ($('mtxDate')) $('mtxDate').value = getTodayIsoLocal();
  }

  function loadLedgerIntoForm(ledgerId) {
    const l = (db.ledger || []).find(x => x.id === ledgerId);
    if (!l) return;
    if ($('editMoneyTxId')) $('editMoneyTxId').value = l.id;
    if ($('moneyTxFormHeading')) $('moneyTxFormHeading').textContent = 'लेनदेन एडिट करें (' + l.id + ')';
    if ($('moneyTxSubmitBtn')) $('moneyTxSubmitBtn').textContent = '💾 बदलाव अपडेट करें';
    $('resetMoneyTxFormBtn')?.classList.remove('hidden');

    if ($('mtxCategory')) $('mtxCategory').value = l.category || 'Dealer';
    populateLedgerParties();
    const partySel = $('mtxPartyId');
    if (partySel) {
      if (!Array.from(partySel.options).some(o => o.value === l.partyId)) {
        const opt = document.createElement('option');
        opt.value = l.partyId || 'GENERAL';
        opt.textContent = l.partyName || l.partyId || 'सामान्य';
        partySel.appendChild(opt);
      }
      partySel.value = l.partyId || 'GENERAL';
    }
    const typeSel = $('mtxType');
    if (typeSel) {
      if (!Array.from(typeSel.options).some(o => o.value === l.type)) {
        const opt = document.createElement('option');
        opt.value = l.type;
        opt.textContent = l.type;
        typeSel.appendChild(opt);
      }
      typeSel.value = l.type;
    }
    if ($('mtxAmount')) $('mtxAmount').value = Number(l.amount) || 0;
    if ($('mtxDate')) $('mtxDate').value = l.date || getTodayIsoLocal();
    if ($('mtxMode')) {
      if (!Array.from($('mtxMode').options).some(o => o.value === l.mode)) {
        const opt = document.createElement('option');
        opt.value = l.mode || 'UPI';
        opt.textContent = l.mode || 'UPI';
        $('mtxMode').appendChild(opt);
      }
      $('mtxMode').value = l.mode || 'UPI';
    }
    if ($('mtxNote')) $('mtxNote').value = l.note || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function isLedgerInflowType(t) {
    return t === 'Received' || t === 'Money Received' || t === 'Capital';
  }

  function renderTxReceivedView() {
    populateLedgerParties();
    if ($('mtxDate') && !$('mtxDate').value) {
      $('mtxDate').value = new Date().toISOString().slice(0, 10);
    }
    const pendingWrap = $('pendingTokenApprovalsWrap');
    if (pendingWrap) {
      const pendList = (db.tokenBookings || []).filter(b => b.status === 'Pending Approval').slice().reverse();
      pendingWrap.innerHTML = pendList.length
        ? `<table class="data-table">
            <thead><tr><th>दिनांक / ID</th><th>क्लाइंट व मोबाइल</th><th>भुगतान व UTR No.</th><th>कुल रेट / बकाया</th><th>एक्शन</th></tr></thead>
            <tbody>
              ${pendList.map(b => `<tr>
                <td><strong>${esc(b.id)}</strong><br><span class="muted-note">${esc(fmtDateIN(b.date))}</span></td>
                <td><strong>${esc(b.name)}</strong><br><span class="muted-note">📱 ${esc(b.mobile)} · ${esc(b.city || '-')}</span></td>
                <td><span class="badge badge-amber">${esc(b.payMode)} · ${fmtMoney(b.tokenAmount)}</span><br><code>UTR: ${esc(b.utrNo || '-')}</code></td>
                <td>कुल: ${fmtMoney(b.appliedRate)}<br><span class="muted-note">बकाया: ${fmtMoney(b.balanceAmount)}${b.installmentCount ? ' (' + b.installmentCount + ' किस्त)' : ''}</span></td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-green" data-approve-tb="${esc(b.id)}">✔ अप्रूव करें</button>
                  <button type="button" class="btn btn-sm btn-red" data-reject-tb="${esc(b.id)}">✖ रिजेक्ट</button>
                </td>
              </tr>`).join('')}
            </tbody>
          </table>`
        : '<p class="muted-note">अभी कोई पेंडिंग UPI/टोकन बुकिंग वेरिफिकेशन बाकी नहीं है।</p>';
    }

    const wrap = $('moneyTxTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.ledger.length
      ? `<table class="data-table"><thead><tr><th>दिनांक</th><th>श्रेणी / पार्टी</th><th>प्रकार</th><th>राशि</th><th>मोड</th><th>विवरण</th><th>एक्शन</th></tr></thead><tbody>
          ${db.ledger
        .slice()
        .reverse()
        .map(l => `<tr>
              <td>${esc(fmtDateIN(l.date))}</td>
              <td><span class="badge badge-blue">${esc(l.category)}</span> ${esc(l.partyName)}</td>
              <td>${isLedgerInflowType(l.type) ? `<span class="badge badge-green">प्राप्त (${esc(l.type)})</span>` : `<span class="badge badge-red">भुगतान (${esc(l.type)})</span>`}</td>
              <td><strong>${fmtMoney(l.amount)}</strong></td>
              <td>${esc(l.mode)}</td>
              <td>${esc(l.note || '-')}</td>
              <td class="table-actions">
                <button type="button" class="btn btn-sm btn-outline-blue" data-edit-ledger="${esc(l.id)}">✎ एडिट</button>
                <button type="button" class="btn btn-sm btn-red" data-del-ledger="${esc(l.id)}">🗑️ डिलीट</button>
              </td>
            </tr>`).join('')}
        </tbody></table>`
      : '<p class="muted-note">अभी कोई लेनदेन दर्ज नहीं है।</p>';

    const dueWrap = $('dueInstallmentsWrap');
    if (dueWrap) {
      const today = getTodayIsoLocal();
      const dueRows = [];
      (db.registrations || []).forEach(r => {
        (r.installmentSchedule || []).forEach((inst, idx) => {
          if (!inst.paid) {
            dueRows.push({ r, inst, idx, overdue: String(inst.dueDate || '') < today });
          }
        });
      });
      dueWrap.innerHTML = dueRows.length
        ? `<table class="data-table"><thead><tr><th>क्लाइंट / मोबाइल</th><th>किस्त क्र.</th><th>देय दिनांक</th><th>राशि</th><th>स्थिति</th><th>एक्शन</th></tr></thead><tbody>
            ${dueRows
          .map(
            x => `<tr>
                  <td><strong>${esc(x.r.name)}</strong><br><span class="muted-note">${esc(x.r.mobile)} · ${esc(x.r.city)}</span></td>
                  <td><strong>${esc(x.inst.label)} INSTALMENT</strong></td>
                  <td>${esc(fmtDateIN(x.inst.dueDate))}</td>
                  <td><strong>${fmtMoney(x.inst.amount)}</strong></td>
                  <td>${x.overdue ? '<span class="badge badge-red">⚠️ देय तिथि समाप्त (लॉक रिस्क)</span>' : '<span class="badge badge-amber">आगामी किस्त</span>'}</td>
                  <td><button type="button" class="btn btn-sm btn-primary" data-collect-inst="${esc(x.r.id)}:${x.idx}">💰 किस्त जमा करें</button></td>
                </tr>`
          )
          .join('')}
          </tbody></table>`
        : '<p class="muted-note">अभी किसी क्लाइंट की सॉफ्टवेयर इंस्टॉलमेंट बकाया नहीं है।</p>';
    }
  }

  function resetExpenseForm() {
    if ($('editExpenseId')) $('editExpenseId').value = '';
    if ($('expFormHeading')) $('expFormHeading').textContent = '🧾 नया खर्चा दर्ज करें';
    if ($('expSubmitBtn')) $('expSubmitBtn').textContent = '💾 खर्चा दर्ज करें';
    $('resetExpFormBtn')?.classList.add('hidden');
    $('adminExpenseEntryForm')?.reset();
    if ($('expDate')) $('expDate').value = getTodayIsoLocal();
    if ($('expPaidBy')) $('expPaidBy').value = 'कंपनी कैश/बैंक';
  }

  function loadExpenseIntoForm(expId) {
    const ex = (db.expenses || []).find(x => x.id === expId);
    if (!ex) return;
    renderTxExpenseView();
    if ($('editExpenseId')) $('editExpenseId').value = ex.id;
    if ($('expFormHeading')) $('expFormHeading').textContent = 'खर्चा एंट्री एडिट करें (' + ex.id + ')';
    if ($('expSubmitBtn')) $('expSubmitBtn').textContent = '💾 खर्चा बदलाव अपडेट करें';
    $('resetExpFormBtn')?.classList.remove('hidden');
    setSelectValueSafe($('expWorkshopId'), ex.workshopId, ex.workshopId);
    setSelectValueSafe($('expHeadId'), ex.headId, ex.headId);
    if ($('expAmount')) $('expAmount').value = Number(ex.amount) || 0;
    if ($('expDate')) $('expDate').value = ex.date || getTodayIsoLocal();
    if ($('expPaidBy')) $('expPaidBy').value = ex.paidBy || '';
    if ($('expNote')) $('expNote').value = ex.note || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderTxExpenseView() {
    if ($('expWorkshopId')) {
      $('expWorkshopId').innerHTML = sortedWorkshops(db.workshops)
        .filter(w => isWorkshopAllowedByCategory(w))
        .map(w => `<option value="${esc(w.id)}">${esc(fmtDateIN(w.date))} · ${esc(w.city)} (${esc(modeHindi(w))})</option>`)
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
      ? `<table class="data-table"><thead><tr><th>दिनांक</th><th>वर्कशॉप</th><th>खर्च शीर्षक</th><th>राशि</th><th>विवरण</th><th>एक्शन</th></tr></thead><tbody>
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
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-expense="${esc(ex.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-expense="${esc(ex.id)}">🗑️ डिलीट</button>
                </td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई खर्च दर्ज नहीं है।</p>';
  }

  function resetStaffPayForm() {
    if ($('editStaffPayId')) $('editStaffPayId').value = '';
    if ($('spFormHeading')) $('spFormHeading').textContent = '💵 स्टाफ भुगतान एंट्री';
    if ($('spSubmitBtn')) $('spSubmitBtn').textContent = '💾 स्टाफ पेमेंट सेव करें';
    $('resetStaffPayFormBtn')?.classList.add('hidden');
    $('staffPaymentForm')?.reset();
    if ($('spDate')) $('spDate').value = getTodayIsoLocal();
  }

  function loadStaffPayIntoForm(spId) {
    const sp = (db.staffPayments || []).find(x => x.id === spId);
    if (!sp) return;
    renderTxStaffView();
    if ($('editStaffPayId')) $('editStaffPayId').value = sp.id;
    if ($('spFormHeading')) $('spFormHeading').textContent = 'स्टाफ पेमेंट एडिट करें (' + sp.id + ')';
    if ($('spSubmitBtn')) $('spSubmitBtn').textContent = '💾 पेमेंट बदलाव अपडेट करें';
    $('resetStaffPayFormBtn')?.classList.remove('hidden');
    setSelectValueSafe($('spStaffId'), sp.staffId, sp.staffId);
    setSelectValueSafe($('spType'), sp.type, sp.type);
    if ($('spAmount')) $('spAmount').value = Number(sp.amount) || 0;
    if ($('spDate')) $('spDate').value = sp.date || getTodayIsoLocal();
    setSelectValueSafe($('spMode'), sp.mode, sp.mode);
    if ($('spNote')) $('spNote').value = sp.note || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      ? `<table class="data-table"><thead><tr><th>दिनांक</th><th>स्टाफ</th><th>प्रकार</th><th>राशि</th><th>माध्यम</th><th>नोट</th><th>एक्शन</th></tr></thead><tbody>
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
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-staffpay="${esc(sp.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-staffpay="${esc(sp.id)}">🗑️ डिलीट</button>
                </td>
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
      sumWrap.innerHTML = cats.length
        ? cats
          .map(c => `
                <div class="cat-summary-box">
                  <strong>${esc(c.name)}</strong>${c.typeLabel ? ' (' + esc(c.typeLabel) + ')' : ''}:
                  ${c.enabled !== false ? '<span class="badge badge-green">ON</span>' : '<span class="badge badge-red">OFF</span>'}<br>
                  <span class="muted-note">डेवलपर द्वारा: <strong>${c.allowDeveloper !== false ? 'ON' : 'OFF'}</strong> · डीलर द्वारा: <strong>${c.allowDealer !== false ? 'ON' : 'OFF'}</strong></span>
                </div>
              `)
          .join('')
        : '<p class="muted-note">कोई कैटेगरी नहीं मिली। ऊपर फॉर्म से नई कैटेगरी जोड़ें।</p>';
    }

    const wrap = $('adminCategoriesTableWrap');
    if (!wrap) return;
    wrap.innerHTML = cats.length
      ? `<table class="data-table">
          <thead><tr><th>कैटेगरी नाम</th><th>वर्कशॉप का माध्यम</th><th>कैटेगरी ऑन/ऑफ</th><th>डेवलपर द्वारा</th><th>डीलर द्वारा</th><th>एक्शन</th></tr></thead>
          <tbody>
            ${cats
        .map(c => {
          const isOff = isCategoryOffline(c);
          return `<tr>
                  <td><strong>${esc(c.name)}</strong><br><span class="muted-note">${esc(c.id)}</span></td>
                  <td>${c.typeLabel ? `<span class="badge ${isOff ? 'badge-pink' : 'badge-blue'}">${esc(c.typeLabel)}</span>` : '<span class="muted-note">-</span>'}</td>
                  <td><button type="button" class="toggle-pill-btn ${c.enabled !== false ? 'is-on' : 'is-off'}" data-toggle-cat-enabled="${esc(c.id)}">${c.enabled !== false ? '✔ ON (चालू)' : '✖ OFF (बंद)'}</button></td>
                  <td><button type="button" class="toggle-pill-btn ${c.allowDeveloper !== false ? 'is-on' : 'is-off'}" data-toggle-cat-dev="${esc(c.id)}">${c.allowDeveloper !== false ? '✔ डेवलपर ON' : '✖ डेवलपर OFF'}</button></td>
                  <td><button type="button" class="toggle-pill-btn ${c.allowDealer !== false ? 'is-on' : 'is-off'}" data-toggle-cat-dealer="${esc(c.id)}">${c.allowDealer !== false ? '✔ डीलर ON' : '✖ डीलर OFF'}</button></td>
                  <td class="table-actions">
                    <button type="button" class="btn btn-sm btn-outline-blue" data-edit-cat="${esc(c.id)}">✎ एडिट</button>
                    <button type="button" class="btn btn-sm btn-red" data-del-cat="${esc(c.id)}">🗑️ डिलीट</button>
                  </td>
                </tr>`;
        })
        .join('')}
          </tbody>
        </table>`
      : '<p class="muted-note">कोई कैटेगरी नहीं मिली।</p>';
  }

  function loadCategoryIntoForm(catId) {
    const cat = (db.categories || []).find(c => c.id === catId);
    if (!cat) return;
    if ($('editCatId')) $('editCatId').value = cat.id;
    if ($('catFormHeading')) $('catFormHeading').textContent = 'कैटेगरी एडिट करें (' + cat.id + ')';
    $('resetCatFormBtn')?.classList.remove('hidden');
    if ($('catName')) $('catName').value = cat.name || '';
    if ($('catTypeLabel')) $('catTypeLabel').value = cat.typeLabel || '';
    if ($('catEnabled')) $('catEnabled').checked = cat.enabled !== false;
    if ($('catAllowDev')) $('catAllowDev').checked = cat.allowDeveloper !== false;
    if ($('catAllowDealer')) $('catAllowDealer').checked = cat.allowDealer !== false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncWorkshopOrganizerDealerUI(autoFillFields) {
    const orgType = $('wsOrganizerType')?.value || 'Developer';
    const devGroup = $('wsDeveloperInfoGroup');
    const devSel = $('wsOrganizerDeveloperId');
    const group = $('wsDealerSelectGroup');
    const dlrSel = $('wsOrganizerDealerId');
    const dealers = db.dealers || [];
    const developers = db.developers || [];

    if (dlrSel) {
      const prev = dlrSel.value;
      dlrSel.innerHTML = dealers.length
        ? dealers.map(d => `<option value="${esc(d.id)}">${esc(d.name)} — ${esc(d.city)} (${esc(d.mobile)})</option>`).join('')
        : '<option value="">कोई डीलर मास्टर में नहीं जुड़ा</option>';
      if (prev && dealers.some(d => d.id === prev)) dlrSel.value = prev;
    }

    if (devSel) {
      const prevDev = devSel.value;
      const activeDevs = developers.filter(d => d.status !== 'Inactive');
      const listDevs = activeDevs.length ? activeDevs : developers;
      devSel.innerHTML = listDevs.length
        ? listDevs.map(d => `<option value="${esc(d.id)}">${esc(d.name)}${d.city ? ' — ' + esc(d.city) : ''} (${esc(d.mobile || '')})</option>`).join('')
        : '<option value="">कोई डेवलपर मास्टर में नहीं जुड़ा</option>';
      if (prevDev && listDevs.some(d => d.id === prevDev)) devSel.value = prevDev;
    }

    if (orgType === 'Dealer') {
      devGroup?.classList.add('hidden');
      group?.classList.remove('hidden');
      const chosen = dealers.find(d => d.id === (dlrSel ? dlrSel.value : ''));
      if (autoFillFields && chosen) {
        if ($('wsOrganizerName')) $('wsOrganizerName').value = chosen.name || '';
        if ($('wsContactNo')) $('wsContactNo').value = chosen.mobile || '';
      }
    } else {
      devGroup?.classList.remove('hidden');
      group?.classList.add('hidden');
      const chosenDev = developers.find(d => d.id === (devSel ? devSel.value : ''));
      if (autoFillFields) {
        if (chosenDev) {
          if ($('wsOrganizerName')) $('wsOrganizerName').value = chosenDev.name || '';
          if ($('wsContactNo')) $('wsContactNo').value = chosenDev.mobile || '';
        } else {
          if ($('wsOrganizerName')) $('wsOrganizerName').value = db.settings?.companySupportName || 'ANSH COLOR LAB (SD ALBUM)';
          if ($('wsContactNo')) $('wsContactNo').value = db.settings?.whatsappNumber || '9111999801';
        }
      }
    }
  }

  function syncWorkshopCategoryCompat() {
    const catSel = $('wsCategoryId');
    const typeDisp = $('wsTypeLabelDisplay');
    const orgSel = $('wsOrganizerType');
    const hint = $('wsCategoryCompatHint');
    if (!catSel) return;
    const cat = (db.categories || []).find(c => c.id === catSel.value) || null;
    if (typeDisp) typeDisp.value = cat ? cat.typeLabel || '' : '';
    if (orgSel) {
      const devOpt = orgSel.querySelector('option[value="Developer"]');
      const dlrOpt = orgSel.querySelector('option[value="Dealer"]');
      if (devOpt) devOpt.disabled = false;
      if (dlrOpt) dlrOpt.disabled = false;
    }
    const orgType = orgSel ? orgSel.value : 'Developer';
    if (hint && cat) {
      hint.innerHTML =
        `चयनित कैटेगरी: <strong>${esc(cat.name)}</strong> (${esc(cat.typeLabel || '')} · ${cat.enabled !== false ? 'ON' : 'OFF'}) — ` +
        `डेवलपर: <strong>${cat.allowDeveloper !== false ? 'अनुमत' : 'बंद'}</strong> · ` +
        `डीलर: <strong>${cat.allowDealer !== false ? 'अनुमत' : 'बंद'}</strong>`;
    }
    const warnBox = $('wsCategoryOffWarnBox');
    if (warnBox) {
      const orgAllowed = orgType === 'Dealer' ? cat && cat.allowDealer !== false : cat && cat.allowDeveloper !== false;
      if (cat && (cat.enabled === false || !orgAllowed)) {
        const reasons = [];
        if (cat.enabled === false) reasons.push(`कैटेगरी "${cat.name}" OFF है`);
        if (!orgAllowed) reasons.push(`"${orgType === 'Dealer' ? 'डीलर द्वारा' : 'डेवलपर द्वारा'}" विकल्प OFF है`);
        warnBox.innerHTML =
          `⚠️ <strong>सावधानी:</strong> ${esc(reasons.join(' और '))} — यदि आप अभी सेव करेंगे तो यह वर्कशॉप <strong>डैशबोर्ड, वर्कशॉप सूची और रजिस्ट्रेशन में नहीं दिखेगा</strong>। ` +
          `<button id="quickEnableWsCatBtn" type="button" class="btn btn-sm btn-primary" style="margin-left:6px;">⚡ अभी ON करें</button>`;
        warnBox.classList.remove('hidden');
      } else {
        warnBox.classList.add('hidden');
        warnBox.innerHTML = '';
      }
    }
    syncWorkshopOrganizerDealerUI(false);
  }

  function renderAdminWorkshopsView() {
    const catSel = $('wsCategoryId');
    if (catSel) {
      const prev = catSel.value;
      const cats = db.categories || [];
      catSel.innerHTML = cats
        .map(c => `<option value="${esc(c.id)}">${esc(c.name)}${c.typeLabel ? ' (' + esc(c.typeLabel) + ')' : ''} ${c.enabled === false ? '[OFF]' : ''}</option>`)
        .join('');
      if (prev && cats.some(c => c.id === prev)) catSel.value = prev;
      syncWorkshopCategoryCompat();
    }
    if (!$('editWsId')?.value && !$('wsOrganizerName')?.value) {
      syncWorkshopOrganizerDealerUI(true);
    } else {
      syncWorkshopOrganizerDealerUI(false);
    }

    const wrap = $('adminWorkshopsTableWrap');
    if (!wrap) return;
    const list = sortedWorkshops(db.workshops);
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>दिनांक / समय</th><th>कैटेगरी व माध्यम</th><th>आयोजक / संपर्क</th><th>GPS लोकेशन</th><th>सीटें / स्थिति</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${list
        .map(w => {
          const booked = getBookedCount(w.id);
          const cat = getWorkshopCategory(w);
          const isOff = isCategoryOffline(w);
          const allowed = isWorkshopAllowedByCategory(w);
          const assignedDlr = w.organizerType === 'Dealer' && w.organizerDealerId ? (db.dealers || []).find(d => d.id === w.organizerDealerId) : null;
          const hasCustomPrice = !!(db.workshopPricing && db.workshopPricing[w.id]);
          const stMeta = getWorkshopStatusMeta(w);
          const hlCls = lastSavedWsId && lastSavedWsId === w.id ? ' class="ws-row-highlight"' : '';
          return `<tr${hlCls}>
                <td><strong>${esc(fmtDateIN(w.date))}</strong><br><span class="muted-note">${esc(w.time)}</span></td>
                <td><span class="badge ${isOff ? 'badge-pink' : 'badge-blue'}">${esc(cat ? cat.name + (cat.typeLabel ? ' (' + cat.typeLabel + ')' : '') : modeHindi(w))}</span> <strong>${esc(w.city)}</strong><br><span class="muted-note">${esc(w.title)}</span></td>
                <td><strong>${esc(orgHindi(w.organizerType))}</strong>: ${esc(assignedDlr ? assignedDlr.name : w.organizerName)}<br><span class="muted-note">${esc(w.contactNo)}</span></td>
                <td><code>${Number(w.lat).toFixed(4)}, ${Number(w.lng).toFixed(4)}</code><br><span class="muted-note">${w.radiusMeters}m दायरा</span></td>
                <td>${booked} / ${w.capacity}<br><span class="badge ${allowed ? stMeta.badgeCls : 'badge-red'}">${allowed ? esc(stMeta.label) : 'कैटेगरी/आयोजक OFF'}</span>${!allowed ? `<br><button type="button" class="btn btn-sm btn-outline-blue" data-enable-ws-cat="${esc(w.id)}" style="margin-top:4px;">⚡ अभी ON करें</button>` : ''}${hasCustomPrice ? '<br><span class="badge badge-offer" style="margin-top:3px;">💰 कस्टम प्राइस</span>' : ''}</td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-ws="${esc(w.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-primary" data-ws-price="${esc(w.id)}">💰 प्राइसिंग व ऑफर</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-ws="${esc(w.id)}">🗑️ डिलीट</button>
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
    $('resetWsFormBtn')?.classList.remove('hidden');
    const cat = getWorkshopCategory(ws);
    if ($('wsCategoryId') && cat) $('wsCategoryId').value = cat.id;
    syncWorkshopCategoryCompat();
    $('wsOrganizerType').value = ws.organizerType || 'Developer';
    syncWorkshopOrganizerDealerUI(false);
    if ($('wsOrganizerDealerId') && ws.organizerDealerId) {
      $('wsOrganizerDealerId').value = ws.organizerDealerId;
    }
    if ($('wsOrganizerDeveloperId') && ws.organizerDeveloperId) {
      $('wsOrganizerDeveloperId').value = ws.organizerDeveloperId;
    }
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
    const normalizedStatus = !ws.status || ws.status === 'Active' ? 'Open' : ws.status;
    if ($('wsStatus')) {
      $('wsStatus').value = normalizedStatus;
      if (!$('wsStatus').value) $('wsStatus').value = 'Open';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function loadExpHeadIntoForm(headId) {
    const h = (db.expenseHeads || []).find(x => x.id === headId);
    if (!h) return;
    if ($('editExpHeadId')) $('editExpHeadId').value = h.id;
    if ($('newExpHeadName')) $('newExpHeadName').value = h.name || '';
    if ($('expHeadFormHeading')) $('expHeadFormHeading').textContent = 'एक्सपेंस हेड एडिट करें (' + h.id + ')';
    $('resetExpHeadBtn')?.classList.remove('hidden');
    $('newExpHeadName')?.focus();
  }

  function renderAdminExpHeadView(blockedHeadId) {
    if ($('adminExpenseHeadsList')) {
      $('adminExpenseHeadsList').innerHTML = db.expenseHeads
        .map(h => `
            <div class="chip-row">
              <span>${esc(h.name)}</span>
              <span class="table-actions">
                <button type="button" class="btn btn-sm btn-outline-blue" data-edit-exphead="${esc(h.id)}" title="एडिट करें">✎</button>
                <button type="button" class="btn btn-sm btn-red" data-del-exphead="${esc(h.id)}" title="डिलीट करें">✖</button>
              </span>
            </div>
          `)
        .join('');
    }

    const blockedBox = $('expHeadDeleteBlockedBox');
    if (blockedBox) {
      if (blockedHeadId) {
        const hd = db.expenseHeads.find(h => h.id === blockedHeadId);
        const linked = db.expenses.filter(e => e.headId === blockedHeadId);
        if (hd && linked.length > 0) {
          blockedBox.classList.remove('hidden');
          blockedBox.innerHTML = `
              <h4>⛔ "${esc(hd.name)}" डिलीट नहीं किया जा सकता!</h4>
              <p class="muted-note" style="color:#7f1d1d;">इस एक्सपेंस हेड में अभी <strong>${linked.length} खर्च ट्रांजेक्शन</strong> मौजूद हैं। नीचे से इन ट्रांजेक्शन को डिलीट करने के बाद ही यह एक्सपेंस हेड डिलीट होगा:</p>
              <table class="data-table mt-8">
                <thead><tr><th>दिनांक</th><th>वर्कशॉप</th><th>राशि</th><th>विवरण</th><th>एक्शन</th></tr></thead>
                <tbody>
                  ${linked
              .map(ex => {
                const ws = getWorkshopById(ex.workshopId);
                return `<tr>
                        <td>${esc(fmtDateIN(ex.date))}</td>
                        <td>${esc(ws ? ws.city : ex.workshopId)}</td>
                        <td><strong>${fmtMoney(ex.amount)}</strong> (${esc(ex.paidBy)})</td>
                        <td>${esc(ex.note || '-')}</td>
                        <td><button type="button" class="btn btn-sm btn-red" data-del-linked-expense="${esc(ex.id)}:${esc(blockedHeadId)}">🗑️ एंट्री डिलीट करें</button></td>
                      </tr>`;
              })
              .join('')}
                </tbody>
              </table>
            `;
        } else {
          blockedBox.classList.add('hidden');
          blockedBox.innerHTML = '';
        }
      } else {
        blockedBox.classList.add('hidden');
        blockedBox.innerHTML = '';
      }
    }

    if ($('adminExpenseHeadSummaryWrap')) {
      $('adminExpenseHeadSummaryWrap').innerHTML = `
        <table class="data-table">
          <thead><tr><th>खर्च शीर्षक</th><th>एंट्री संख्या</th><th>कुल खर्च</th><th>एक्शन</th></tr></thead>
          <tbody>
            ${db.expenseHeads
          .map(h => {
            const matching = db.expenses.filter(e => e.headId === h.id);
            const sum = matching.reduce((s, e) => s + (Number(e.amount) || 0), 0);
            return `<tr>
                <td><strong>${esc(h.name)}</strong></td>
                <td>${matching.length}</td>
                <td><strong>${fmtMoney(sum)}</strong></td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-exphead="${esc(h.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-exphead="${esc(h.id)}">🗑️ डिलीट</button>
                </td>
              </tr>`;
          })
          .join('')}
          </tbody>
        </table>
      `;
    }
  }

  /** Populate the Data Source Master form for editing an existing source name. */
  function loadDataSourceIntoForm(sourceName) {
    const clean = String(sourceName || '').trim();
    if (!clean) return;
    if ($('editDataSourceOldName')) $('editDataSourceOldName').value = clean;
    if ($('newDataSourceName')) $('newDataSourceName').value = clean;
    if ($('dataSourceFormHeading')) $('dataSourceFormHeading').textContent = 'डेटा सोर्स एडिट करें';
    $('resetDataSourceBtn')?.classList.remove('hidden');
    $('newDataSourceName')?.focus();
  }

  /** Render Master Setup -> Data Source Master list, linked-member guard, and party counts. */
  function renderAdminDataSourceView(blockedSourceName) {
    const list = getPartySourcesMasterList(db);
    const countMap = {};
    const membersBySrc = {};
    (Array.isArray(db.members) ? db.members : []).forEach(m => {
      const k = normalizePartyDataSource(m && m.dataSource).toLowerCase();
      if (!k) return;
      countMap[k] = (countMap[k] || 0) + 1;
      if (!membersBySrc[k]) membersBySrc[k] = [];
      membersBySrc[k].push(m);
    });

    if ($('adminDataSourcesList')) {
      $('adminDataSourcesList').innerHTML = list.length
        ? list.map(s => `
            <div class="chip-row">
              <span>${esc(s)} <strong style="color:#1e40af;">(${countMap[s.toLowerCase()] || 0})</strong></span>
              <span class="table-actions">
                <button type="button" class="btn btn-sm btn-outline-blue" data-edit-datasource="${esc(s)}" title="नाम बदलें">✎</button>
                <button type="button" class="btn btn-sm btn-red" data-del-datasource="${esc(s)}" title="डिलीट करें">✖</button>
              </span>
            </div>
          `).join('')
        : '<p class="muted-note">अभी कोई डेटा सोर्स दर्ज नहीं है — ऊपर बॉक्स से नया डेटा सोर्स जोड़ें।</p>';
    }

    const blockedBox = $('dataSourceDeleteBlockedBox');
    if (blockedBox) {
      const bKey = String(blockedSourceName || '').trim().toLowerCase();
      const linked = bKey ? (membersBySrc[bKey] || []) : [];
      if (blockedSourceName && linked.length > 0) {
        blockedBox.classList.remove('hidden');
        blockedBox.innerHTML = `
          <h4>⛔ "${esc(blockedSourceName)}" डिलीट नहीं किया जा सकता!</h4>
          <p class="muted-note" style="color:#7f1d1d;">इस डेटा सोर्स से अभी <strong>${linked.length} पार्टीज़</strong> जुड़ी हुई हैं। पार्टी मास्टर में उनका डेटा सोर्स बदलने या नाम एडिट करने के बाद ही इसे हटाया जा सकता है।</p>
        `;
      } else {
        blockedBox.classList.add('hidden');
        blockedBox.innerHTML = '';
      }
    }

    if ($('adminDataSourceSummaryWrap')) {
      $('adminDataSourceSummaryWrap').innerHTML = list.length
        ? `<table class="data-table">
            <thead><tr><th>डेटा सोर्स नाम</th><th>पार्टी संख्या</th><th>एक्शन</th></tr></thead>
            <tbody>
              ${list.map(s => {
          const cnt = countMap[s.toLowerCase()] || 0;
          return `<tr>
                  <td><strong>${esc(s)}</strong></td>
                  <td><strong>${cnt}</strong></td>
                  <td class="table-actions">
                    <button type="button" class="btn btn-sm btn-outline-blue" data-edit-datasource="${esc(s)}">✎ एडिट</button>
                    <button type="button" class="btn btn-sm btn-red" data-del-datasource="${esc(s)}">🗑️ डिलीट</button>
                  </td>
                </tr>`;
        }).join('')}
            </tbody>
          </table>`
        : '<p class="muted-note" style="padding:10px;">कोई डेटा सोर्स उपलब्ध नहीं है।</p>';
    }
    syncPartySourceDatalists();
  }

  function syncPriceModeTabsUI() {
    document.querySelectorAll('#priceModeTabs [data-pricetab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-pricetab') === activePriceModeTab);
    });
    $('adminPricingForm')?.classList.toggle('hidden', activePriceModeTab !== 'enduser');
    $('priceDealerPanel')?.classList.toggle('hidden', activePriceModeTab !== 'dealer');
  }

  function syncOffer1BoxVisualState() {
    const mrpOn = $('priceMrpEnabled') ? !!$('priceMrpEnabled').checked : true;
    $('mrpTierBox')?.classList.toggle('is-disabled-box', !mrpOn);
    $('mrpOffNotice')?.classList.toggle('hidden', mrpOn);
    const isOn = !!$('priceOffer1Enabled')?.checked;
    $('offer1TierBox')?.classList.toggle('is-disabled-box', !isOn);
    $('offer1OffNotice')?.classList.toggle('hidden', isOn);
  }

  function populatePriceItemSelector() {
    const items = getItemsList();
    const sel = $('priceItemSelect');
    if (sel) {
      if (!items.some(it => it.id === selectedPricingItemId)) {
        selectedPricingItemId = items[0].id;
      }
      sel.innerHTML = items
        .map(it => `<option value="${esc(it.id)}">${esc(it.name)}${it.code ? ' [' + esc(it.code) + ']' : ''}${it.enabled === false ? ' (निष्क्रिय)' : ''}</option>`)
        .join('');
      sel.value = selectedPricingItemId;
    }
    const curItem = getItemById(selectedPricingItemId);
    selectedPricingItemId = curItem.id;
    if ($('priceActiveItemBadge')) {
      $('priceActiveItemBadge').textContent = curItem.name + (curItem.enabled === false ? ' (OFF)' : '');
    }
    const delBtn = $('deletePriceItemBtn');
    if (delBtn) {
      delBtn.classList.toggle('hidden', items.length <= 1 || curItem.id === items[0].id);
    }
    return curItem;
  }

  function populatePriceTargetSelect() {
    const targetSel = $('priceTargetWsId');
    if (!targetSel) return;
    const curItem = getItemById(selectedPricingItemId);
    const wsMap = (curItem && curItem.workshopPricing) || {};
    const allWs = sortedWorkshops(db.workshops || []);
    const opts =
      '<option value="global">🌐 सामान्य / ग्लोबल प्राइसिंग (सभी डिफ़ॉल्ट वर्कशॉप के लिए)</option>' +
      allWs
        .map(w => {
          const hasC = !!wsMap[w.id];
          return `<option value="${esc(w.id)}">🎯 ${esc(w.id)} · ${esc(w.city)} (${esc(fmtDateIN(w.date))}) — ${esc(w.title)}${hasC ? ' [कस्टम प्राइस सक्रिय]' : ''}</option>`;
        })
        .join('');
    targetSel.innerHTML = opts;
    if (selectedPricingWsId && selectedPricingWsId !== 'global' && !allWs.some(w => w.id === selectedPricingWsId)) {
      selectedPricingWsId = 'global';
    }
    targetSel.value = selectedPricingWsId || 'global';
  }

  function renderWsCustomPricingList() {
    const wrap = $('wsCustomPricingListWrap');
    if (!wrap) return;
    const curItem = getItemById(selectedPricingItemId);
    const map = (curItem && curItem.workshopPricing) || {};
    const keys = Object.keys(map).filter(id => map[id]);
    if (!keys.length) {
      wrap.innerHTML = `<p class="muted-note">आइटम <strong>${esc(curItem.name)}</strong> के लिए अभी किसी वर्कशॉप का अलग प्राइस सेट नहीं है — सभी में इस आइटम का ग्लोबल प्राइस लागू है।</p>`;
      return;
    }
    wrap.innerHTML = `
        <table class="data-table">
          <thead><tr><th>वर्कशॉप / दिनांक</th><th>MRP</th><th>सभी ऑफर व छूट विवरण (क्रमशः 1 से 6)</th><th>कुल बचत व फाइनल कीमत</th><th>एक्शन</th></tr></thead>
          <tbody>
            ${keys
        .map(wsId => {
          const ws = getWorkshopById(wsId);
          const calc = getPricingCalc(map[wsId]);
          const lines = [];
          lines.push(calc.offer1Enabled
            ? `<div><strong>ऑफर 1:</strong> ${esc(calc.discountName)} (${calc.discPct}%) → <strong>-${fmtMoney(calc.discAmt)}</strong> (शेष: ${fmtMoney(calc.afterDisc)})</div>`
            : `<div><strong>ऑफर 1:</strong> ${esc(calc.discountName)} — <span class="muted-note">बंद (पूर्ण MRP)</span></div>`);
          if (calc.offerEnabled) {
            lines.push(`<div><strong>ऑफर 2:</strong> ${esc(calc.offerTitle)}${calc.offerExtraType === 'percent' ? ' (' + calc.offerExtraValue + '%)' : ''} → <strong>-${fmtMoney(calc.extraAmt)}</strong> (शेष: ${fmtMoney(calc.workshopFinal)})</div>`);
          } else {
            lines.push('<div class="muted-note">ऑफर 2 (वर्कशॉप स्पेशल): बंद</div>');
          }
          if (calc.offerEarlyEnabled) {
            lines.push(`<div><strong>ऑफर 3:</strong> ${esc(calc.offerEarlyTitle)} → -${fmtMoney(calc.earlyAmt)}</div>`);
          }
          if (calc.offerFirstBookEnabled) {
            lines.push(`<div><strong>ऑफर 4:</strong> ${esc(calc.offerFirstBookTitle)} → -${fmtMoney(calc.firstBookAmt)}</div>`);
          }
          if (calc.offerEarlyEnabled || calc.offerFirstBookEnabled) {
            lines.push(`<div class="muted-note" style="color:#991b1b;">(नियम: ऑफर 3 व 4 में केवल 1 बोनस -${fmtMoney(calc.displayBonusAmt)} लागू)</div>`);
          }
          if (calc.offer4Enabled && calc.offer4Title) {
            lines.push(`<div><strong>ऑफर 5:</strong> ${esc(calc.offer4Title)}</div>`);
          }
          if (calc.offer5Enabled && (calc.offer5Title || calc.offer5Amt > 0)) {
            lines.push(`<div><strong>ऑफर 6:</strong> ${esc(calc.offer5Title || 'कस्टम ऑफर')}${calc.offer5Amt > 0 ? ' → <strong>-' + fmtMoney(calc.offer5Amt) + '</strong>' : ''}</div>`);
          }
          const totalSaved = Math.max(0, Math.round(calc.mrp - calc.sheetNetWithOneBonus));
          return `<tr>
                  <td><strong>${esc(ws ? ws.city + ' (' + fmtDateIN(ws.date) + ')' : wsId)}</strong><br><span class="muted-note">${esc(ws ? ws.title : '')}</span></td>
                  <td><strong>${fmtMoney(calc.mrp)}</strong>${calc.mrpEnabled === false ? '<br><span class="badge badge-red">MRP बंद</span>' : ''}</td>
                  <td style="font-size:12px;line-height:1.45;">${lines.join('')}</td>
                  <td>
                    <span class="muted-note">कुल बचत: <strong>-${fmtMoney(totalSaved)}</strong></span><br>
                    <strong style="font-size:15px;color:#15803d;">${fmtMoney(calc.sheetNetWithOneBonus)}</strong>
                    ${calc.displayBonusAmt > 0 ? `<br><span class="muted-note">(बिना बोनस 3/4: ${fmtMoney(calc.workshopFinal - calc.offer5Amt)})</span>` : ''}
                  </td>
                  <td class="table-actions">
                    <button type="button" class="btn btn-sm btn-outline-blue" data-edit-wsprice="${esc(wsId)}">✎ एडिट</button>
                    <button type="button" class="btn btn-sm btn-red" data-del-wsprice="${esc(wsId)}">🗑️ डिलीट</button>
                  </td>
                </tr>`;
        })
        .join('')}
          </tbody>
        </table>
      `;
  }

  function renderSelectiveDealerPrices() {
    const curItem = getItemById(selectedPricingItemId);
    const commonVal = Number(curItem.dealerCommonPrice) || 0;
    if ($('dealerCommonPriceInput')) $('dealerCommonPriceInput').value = commonVal;

    const euCalc = getPricingCalc(curItem.pricing);
    if ($('dealerCommonMarginHint')) {
      const euBase = Math.round(euCalc.afterDisc);
      const diff = euBase - commonVal;
      $('dealerCommonMarginHint').textContent =
        `एंड यूज़र रेट (${fmtMoney(euBase)}) की तुलना में डीलर अंतर: ${diff >= 0 ? fmtMoney(diff) + ' कम (डीलर मार्जिन)' : fmtMoney(Math.abs(diff)) + ' अधिक'}`;
    }

    const dlrSel = $('selectiveDealerSelect');
    const dealers = db.dealers || [];
    if (dlrSel) {
      const prev = dlrSel.value;
      dlrSel.innerHTML = dealers.length
        ? dealers.map(d => `<option value="${esc(d.id)}">${esc(d.name)} — ${esc(d.city)} (${esc(d.userId)})</option>`).join('')
        : '<option value="">कोई डीलर मास्टर में दर्ज नहीं</option>';
      if (prev && dealers.some(d => d.id === prev)) dlrSel.value = prev;
    }

    const wrap = $('selectiveDealerPriceTableWrap');
    if (wrap) {
      if (!dealers.length) {
        wrap.innerHTML = '<p class="muted-note">पहले "मास्टर → डीलर मास्टर" से डीलर जोड़ें।</p>';
      } else {
        const customMap = curItem.dealerCustomPrices || {};
        wrap.innerHTML = `
          <table class="data-table">
            <thead><tr><th>डीलर नाम / शहर</th><th>लागू डीलर प्राइस</th><th>स्टेटस / कारण</th><th>एक्शन</th></tr></thead>
            <tbody>
              ${dealers.map(d => {
          const ov = customMap[d.id];
          const isCustom = !!(ov && ov.price !== undefined && ov.price !== '');
          const effPrice = isCustom ? Number(ov.price) || 0 : commonVal;
          return `<tr>
                  <td><strong>${esc(d.name)}</strong><br><span class="muted-note">${esc(d.city)} · <code>${esc(d.userId)}</code></span></td>
                  <td><strong style="font-size:15px;color:${isCustom ? '#b45309' : '#15803d'};">${fmtMoney(effPrice)}</strong></td>
                  <td>
                    <span class="badge ${isCustom ? 'badge-amber' : 'badge-green'}">${isCustom ? '⭐ पर्टिकुलर प्राइस' : 'कॉमन प्राइस'}</span>
                    ${isCustom && ov.note ? `<div class="muted-note">${esc(ov.note)}</div>` : ''}
                  </td>
                  <td class="table-actions">
                    <button type="button" class="btn btn-sm btn-outline-blue" data-edit-dlr-price="${esc(d.id)}">✎ बदलें</button>
                    ${isCustom ? `<button type="button" class="btn btn-sm btn-red" data-reset-dlr-price="${esc(d.id)}">↩️ कॉमन करें</button>` : ''}
                  </td>
                </tr>`;
        }).join('')}
            </tbody>
          </table>
        `;
      }
    }
    renderDealerPriceSummaryPreview();
  }

  function renderDealerPriceSummaryPreview() {
    const box = $('adminDealerPricingPreview');
    if (!box) return;
    const curItem = getItemById(selectedPricingItemId);
    const commonVal = Number(curItem.dealerCommonPrice) || 0;
    const customMap = curItem.dealerCustomPrices || {};
    const customRows = Object.keys(customMap)
      .map(dId => {
        const dlr = (db.dealers || []).find(x => x.id === dId);
        const ov = customMap[dId];
        if (!dlr || !ov) return '';
        return `<li><strong>${esc(dlr.name)}</strong> (${esc(dlr.city)}): <strong style="color:#b45309;">${fmtMoney(ov.price)}</strong>${ov.note ? ' — <span class="muted-note">' + esc(ov.note) + '</span>' : ''}</li>`;
      })
      .filter(Boolean);

    box.innerHTML = `
      <div class="dealer-rate-summary-card">
        <h4>🤝 डीलर प्राइस समरी — ${esc(curItem.name)}</h4>
        <div style="font-size:13.5px;">
          <strong>कॉमन डीलर प्राइस:</strong> <strong style="font-size:16px;color:#15803d;">${fmtMoney(commonVal)}</strong>
        </div>
        ${customRows.length
        ? `<div style="margin-top:8px;font-size:12.5px;"><strong>पर्टिकुलर डीलर रेट (${customRows.length}):</strong><ul style="margin:4px 0 0 18px;">${customRows.join('')}</ul></div>`
        : '<div class="muted-note" style="margin-top:6px;">अभी कोई पर्टिकुलर डीलर रेट सेट नहीं — सभी डीलरों पर कॉमन प्राइस लागू है।</div>'}
      </div>
    `;
  }

  function renderAllItemsPriceSummary() {
    const wrap = $('allItemsPriceSummaryWrap');
    if (!wrap) return;
    const items = getItemsList();
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>आइटम / मॉडल</th><th>एंड यूज़र (MRP → ऑफर)</th><th>कॉमन डीलर प्राइस</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${items.map(it => {
      const c = getPricingCalc(it.pricing);
      const spCnt = Object.keys(it.dealerCustomPrices || {}).length;
      const isSel = it.id === selectedPricingItemId;
      return `<tr style="${isSel ? 'background:#eff6ff;' : ''}">
              <td><strong>${esc(it.name)}</strong>${it.code ? `<br><span class="muted-note">${esc(it.code)}</span>` : ''} ${it.enabled === false ? '<span class="badge badge-red">OFF</span>' : ''}</td>
              <td>${c.mrpEnabled !== false ? `MRP: <strong>${fmtMoney(c.mrp)}</strong>` : `<span class="badge badge-red">MRP बंद</span> <span class="muted-note">(बेस: ${fmtMoney(c.mrp)})</span>`}<br><span class="muted-note">${c.offer1Enabled ? `ऑफर 1: ${fmtMoney(c.afterDisc)}` : 'ऑफर 1 बंद'} · WS: ${fmtMoney(c.offerEnabled ? c.sheetNetWithOneBonus : c.afterDisc)}</span></td>
              <td><strong>${fmtMoney(it.dealerCommonPrice)}</strong>${spCnt ? `<br><span class="badge badge-amber">⭐ ${spCnt} स्पेशल डीलर</span>` : ''}</td>
              <td class="table-actions">
                <button type="button" class="btn btn-sm ${isSel ? 'btn-primary' : 'btn-outline-blue'}" data-select-price-item="${esc(it.id)}">${isSel ? '✔ चयनित' : 'प्राइस खोलें'}</button>
              </td>
            </tr>`;
    }).join('')}
        </tbody>
      </table>
    `;
  }

  function renderAdminPricingView() {
    const curItem = populatePriceItemSelector();
    syncPriceModeTabsUI();
    populatePriceTargetSelect();
    const targetId = selectedPricingWsId || 'global';
    const wsMap = (curItem && curItem.workshopPricing) || {};
    const hasCustom = targetId !== 'global' && !!wsMap[targetId];
    const targetWs = targetId !== 'global' ? getWorkshopById(targetId) : null;
    const p = hasCustom ? wsMap[targetId] : (curItem.pricing || db.pricing);

    const banner = $('priceTargetBanner');
    if (banner) {
      if (targetWs) {
        banner.textContent = hasCustom
          ? `✔ "${curItem.name}" के लिए वर्कशॉप "${targetWs.city} (${fmtDateIN(targetWs.date)})" की कस्टम प्राइसिंग लोड है।`
          : `🎯 "${curItem.name}" के लिए वर्कशॉप "${targetWs.city} (${fmtDateIN(targetWs.date)})" की कस्टम प्राइस सेट करें (ग्लोबल वैल्यू प्री-फिल है)।`;
      } else {
        banner.textContent = `🌐 अभी आप "${curItem.name}" की सामान्य / ग्लोबल एंड यूज़र प्राइसिंग व ऑफर एडिट कर रहे हैं।`;
      }
    }
    $('priceTargetResetWrap')?.classList.toggle('hidden', !hasCustom);

    if ($('priceMrpEnabled')) $('priceMrpEnabled').checked = p.mrpEnabled !== undefined ? !!p.mrpEnabled : true;
    if ($('priceMrp')) $('priceMrp').value = p.mrp;
    if ($('priceOffer1Enabled')) $('priceOffer1Enabled').checked = p.offer1Enabled !== undefined ? !!p.offer1Enabled : true;
    syncOffer1BoxVisualState();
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
          : 'केवल वर्कशॉप और मास्टर क्लास के दिन बुक करने पर अतिरिक्त छूट + 1 साल की फ्री एआई अपडेट';
    }

    if ($('offer5Enabled')) $('offer5Enabled').checked = !!p.offer5Enabled;
    if ($('offer5Title')) $('offer5Title').value = p.offer5Title || '';
    if ($('offer5Type')) $('offer5Type').value = p.offer5Type || 'none';
    if ($('offer5Value')) $('offer5Value').value = p.offer5Value || 0;

    if ($('offerNote')) $('offerNote').value = p.offerNote || '';
    if ($('priceAllowInstallment')) $('priceAllowInstallment').checked = p.allowInstallment !== false;
    if ($('priceInstallmentCount')) $('priceInstallmentCount').value = p.installmentCount || 2;
    if ($('priceInstallmentDuration')) $('priceInstallmentDuration').value = p.installmentDurationDays || 30;
    updatePricingPreview();
    renderSelectiveDealerPrices();
    renderAllItemsPriceSummary();
    renderWsCustomPricingList();
  }

  function updatePricingPreview() {
    syncOffer1BoxVisualState();
    const draft = {
      mrp: Number($('priceMrp')?.value) || 0,
      mrpEnabled: $('priceMrpEnabled') ? !!$('priceMrpEnabled').checked : true,
      offer1Enabled: $('priceOffer1Enabled') ? !!$('priceOffer1Enabled').checked : true,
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
      $('adminPricingPreview').innerHTML = buildPricingHtml(calc, true, true);
    }
  }

  function loadDealerIntoForm(dealerId) {
    const d = (db.dealers || []).find(x => x.id === dealerId);
    if (!d) return;
    if ($('editDealerId')) $('editDealerId').value = d.id;
    if ($('dealerFormHeading')) $('dealerFormHeading').textContent = 'डीलर एडिट करें (' + d.id + ')';
    $('resetDealerFormBtn')?.classList.remove('hidden');
    if ($('dealerName')) $('dealerName').value = d.name || '';
    if ($('dealerCity')) $('dealerCity').value = d.city || '';
    if ($('dealerMobile')) $('dealerMobile').value = d.mobile || '';
    if ($('dealerEmail')) $('dealerEmail').value = d.email || '';
    if ($('dealerUserId')) $('dealerUserId').value = d.userId || '';
    if ($('dealerPassword')) $('dealerPassword').value = d.password || '';
    if ($('dealerCommType')) $('dealerCommType').value = d.commType || 'percent';
    if ($('dealerCommValue')) $('dealerCommValue').value = d.commValue !== undefined ? d.commValue : 15;
    if ($('dealerTarget')) $('dealerTarget').value = d.target !== undefined ? d.target : 10;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function buildUserCredsWaHref({ name, userId, password, roleLabel, loginTabLabel, mobile }) {
    const digits = String(mobile || '').replace(/\D/g, '');
    const waTarget = digits.length === 10 ? `91${digits}` : (digits.length >= 11 ? digits : '');
    const company = (db.settings && db.settings.companySupportName) || 'AI POWER ALBUM';
    const portalUrl = /^https?:$/i.test(window.location.protocol)
      ? `${window.location.origin}${window.location.pathname}#login`
      : '';
    const lines = [
      `नमस्ते ${name || ''} जी,`,
      `*${company}* पोर्टल में आपका लॉगिन विवरण:`,
      roleLabel ? `• रोल: ${roleLabel}` : '',
      loginTabLabel ? `• लॉगिन टैब: ${loginTabLabel}` : '',
      `• User ID: ${userId || ''}`,
      `• Password: ${password || ''}`,
      portalUrl ? `• लॉगिन लिंक: ${portalUrl}` : ''
    ].filter(Boolean);
    return `https://wa.me/${waTarget}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function renderAdminDealersView() {
    const wrap = $('adminDealersTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.dealers.length
      ? `<table class="data-table"><thead><tr><th>डीलर / शहर</th><th>User ID / पासवर्ड</th><th>कमीशन दर</th><th>कुल सेल / कमीशन</th><th>भुगतान व बकाया</th><th>एक्शन</th></tr></thead><tbody>
          ${db.dealers
        .map(d => {
          const sales = db.registrations.filter(r => r.purchased && r.dealerId === d.id);
          const earned = sales.reduce((s, r) => s + (Number(r.commissionAmount) || 0), 0);
          const paid = db.ledger
            .filter(l => l.category === 'Dealer' && l.partyId === d.id && l.type === 'Paid')
            .reduce((s, l) => s + (Number(l.amount) || 0), 0);
          const bal = earned - paid;
          const waHref = buildUserCredsWaHref({
            name: d.name,
            userId: d.userId,
            password: d.password,
            roleLabel: getRoleDef('Dealer').label,
            loginTabLabel: '👤 यूज़र लॉगिन',
            mobile: d.mobile
          });
          return `<tr>
                <td><strong>${esc(d.name)}</strong><br><span class="muted-note">${esc(d.city)} · ${esc(d.mobile)}</span></td>
                <td><code>${esc(d.userId)}</code> / <code>${esc(d.password)}</code></td>
                <td>${d.commType === 'flat' ? fmtMoney(d.commValue) + ' फिक्स' : d.commValue + '%'}</td>
                <td>${sales.length} लाइसेंस<br><strong>${fmtMoney(earned)}</strong></td>
                <td>दिया: ${fmtMoney(paid)}<br><strong>बकाया: ${fmtMoney(bal)}</strong></td>
                <td class="table-actions">
                  <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${esc(waHref)}" title="WhatsApp पर ID व पासवर्ड भेजें">💬 WA</a>
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-dealer="${esc(d.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-dealer="${esc(d.id)}">🗑️ डिलीट</button>
                </td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई डीलर नहीं जुड़ा है।</p>';
  }

  function resetDeveloperForm() {
    $('adminDeveloperForm')?.reset();
    if ($('editDevId')) $('editDevId').value = '';
    if ($('devFormHeading')) $('devFormHeading').textContent = 'नया डेवलपर जोड़ें';
    if ($('devSubmitBtn')) $('devSubmitBtn').textContent = '💾 डेवलपर सेव करें';
    $('resetDevFormBtn')?.classList.add('hidden');
  }

  function loadDeveloperIntoForm(devId) {
    const d = (db.developers || []).find(x => x.id === devId);
    if (!d) return;
    if ($('editDevId')) $('editDevId').value = d.id;
    if ($('devFormHeading')) $('devFormHeading').textContent = 'डेवलपर एडिट करें (' + d.id + ')';
    if ($('devSubmitBtn')) $('devSubmitBtn').textContent = '💾 बदलाव अपडेट करें';
    $('resetDevFormBtn')?.classList.remove('hidden');
    if ($('devName')) $('devName').value = d.name || '';
    if ($('devCity')) $('devCity').value = d.city || '';
    if ($('devMobile')) $('devMobile').value = d.mobile || '';
    if ($('devEmail')) $('devEmail').value = d.email || '';
    if ($('devRoleNote')) $('devRoleNote').value = d.roleNote || '';
    if ($('devStatus')) $('devStatus').value = d.status || 'Active';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAdminDevelopersView() {
    const wrap = $('adminDevelopersTableWrap');
    if (!wrap) return;
    const list = db.developers || [];
    wrap.innerHTML = list.length
      ? `<table class="data-table"><thead><tr><th>डेवलपर / टीम</th><th>संपर्क व शहर</th><th>भूमिका</th><th>स्थिति</th><th>वर्कशॉप / क्लास</th><th>एक्शन</th></tr></thead><tbody>
          ${list
        .map(d => {
          const wsCount = (db.workshops || []).filter(
            w => (w.organizerType || 'Developer') === 'Developer' &&
              (w.organizerDeveloperId === d.id || String(w.organizerName || '').toLowerCase().includes(String(d.name || '').toLowerCase().split('(')[0].trim()))
          ).length;
          const isActive = (d.status || 'Active') !== 'Inactive';
          return `<tr>
                <td><strong>${esc(d.name)}</strong><br><span class="muted-note">${esc(d.id)}</span></td>
                <td>${esc(d.city || '-')}<br><span class="muted-note">${esc(d.mobile || '')}${d.email ? ' · ' + esc(d.email) : ''}</span></td>
                <td>${esc(d.roleNote || '-')}</td>
                <td><span class="badge ${isActive ? 'badge-green' : 'badge-red'}">${isActive ? 'Active' : 'Inactive'}</span></td>
                <td>${wsCount}</td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-dev="${esc(d.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-dev="${esc(d.id)}">🗑️ डिलीट</button>
                </td>
              </tr>`;
        })
        .join('')}
        </tbody></table>`
      : '<div class="empty-box">कोई डेवलपर दर्ज नहीं है। बाईं ओर से नया डेवलपर जोड़ें।</div>';
  }

  function loadPartnerIntoForm(partnerId) {
    const p = (db.partners || []).find(x => x.id === partnerId);
    if (!p) return;
    if ($('editPartnerId')) $('editPartnerId').value = p.id;
    if ($('partnerFormHeading')) $('partnerFormHeading').textContent = 'मैनेजर एडिट करें (' + p.id + ')';
    $('resetPartnerFormBtn')?.classList.remove('hidden');
    if ($('partnerName')) $('partnerName').value = p.name || '';
    if ($('partnerMobile')) $('partnerMobile').value = p.mobile || '';
    if ($('partnerSharePct')) $('partnerSharePct').value = p.sharePct !== undefined ? p.sharePct : 0;
    if ($('partnerRoleNote')) $('partnerRoleNote').value = p.roleNote || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        <thead><tr><th>प्रमोटर</th><th>शेयर (%)</th><th>प्रॉफिट हिस्सा</th><th>दिया गया भुगतान</th><th>एक्शन</th></tr></thead>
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
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-partner="${esc(p.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-partner="${esc(p.id)}">🗑️ डिलीट</button>
                </td>
              </tr>`;
        })
        .join('')}
        </tbody>
      </table>
    `;
  }

  function loadStaffIntoForm(staffId) {
    const s = (db.staff || []).find(x => x.id === staffId);
    if (!s) return;
    if ($('editStaffId')) $('editStaffId').value = s.id;
    if ($('staffFormHeading')) $('staffFormHeading').textContent = 'स्टाफ एडिट करें (' + s.id + ')';
    $('resetStaffFormBtn')?.classList.remove('hidden');
    if ($('staffName')) $('staffName').value = s.name || '';
    if ($('staffMobile')) $('staffMobile').value = s.mobile || '';
    if ($('staffRole')) $('staffRole').value = s.role || '';
    if ($('staffSalary')) $('staffSalary').value = s.salary !== undefined ? s.salary : 0;
    if ($('staffCity')) $('staffCity').value = s.city || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAdminStaffView() {
    const wrap = $('adminStaffTableWrap');
    if (!wrap) return;
    wrap.innerHTML = db.staff.length
      ? `<table class="data-table"><thead><tr><th>स्टाफ नाम</th><th>पद / कार्य</th><th>शहर</th><th>मासिक वेतन</th><th>कुल भुगतान</th><th>एक्शन</th></tr></thead><tbody>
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
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-staff="${esc(s.id)}">✎ एडिट</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-staff="${esc(s.id)}">🗑️ डिलीट</button>
                </td>
              </tr>`;
        }).join('')}
        </tbody></table>`
      : '<p class="muted-note">कोई स्टाफ सदस्य दर्ज नहीं है।</p>';
  }

  function populateUserMasterRoleSelect(selectedRole) {
    const selEl = $('newAdminRole');
    if (!selEl) return;
    const prevVal = selectedRole || selEl.value;
    const roles = getRolesList().filter(r => !r.isGuest);
    selEl.innerHTML = roles
      .map(r => {
        const tag = r.loginScope === 'admin' ? ' — एडमिन लेआउट' : ' — यूज़र लेआउट';
        return `<option value="${esc(r.key)}">${esc(r.label)}${r.lockedAllTrue ? ' 🔒' : ''}${tag}</option>`;
      })
      .join('');
    if (prevVal) {
      const resolved = resolvePermissionRoleFromUserRole(prevVal);
      if (roles.some(r => r.key === resolved)) selEl.value = resolved;
    }
    if (!selEl.value && roles.length) {
      selEl.value = (roles.find(r => r.key === 'Admin') || roles[0]).key;
    }
  }

  function resetRoleManageForm() {
    $('roleManageForm')?.reset();
    if ($('editRoleKey')) $('editRoleKey').value = '';
    if ($('roleMgrHeading')) $('roleMgrHeading').textContent = '🏷️ रोल मास्टर (नया रोल जोड़ें / नाम बदलें — परमिशन से ऑटो-सिंक)';
    if ($('roleSaveBtn')) $('roleSaveBtn').textContent = '➕ नया रोल जोड़ें';
    if ($('roleLoginScopeInput')) {
      $('roleLoginScopeInput').disabled = false;
      $('roleLoginScopeInput').value = 'user';
    }
    $('roleResetBtn')?.classList.add('hidden');
  }

  function loadRoleIntoForm(roleKey) {
    const r = getRolesList().find(x => x.key === roleKey);
    if (!r) return;
    if ($('editRoleKey')) $('editRoleKey').value = r.key;
    if ($('roleLabelInput')) $('roleLabelInput').value = r.label || r.key;
    if ($('roleLoginScopeInput')) {
      $('roleLoginScopeInput').value = r.loginScope === 'admin' ? 'admin' : 'user';
      $('roleLoginScopeInput').disabled = !!(r.isGuest || r.lockedAllTrue);
    }
    if ($('roleMgrHeading')) $('roleMgrHeading').textContent = `🏷️ रोल का नाम बदलें (${r.label})`;
    if ($('roleSaveBtn')) $('roleSaveBtn').textContent = '💾 रोल नाम अपडेट करें';
    $('roleResetBtn')?.classList.remove('hidden');
    $('roleLabelInput')?.focus();
  }

  function renderRoleSyncManager() {
    const wrap = $('rolesManageListWrap');
    if (!wrap) return;
    const roles = getRolesList();
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>क्र.</th><th>रोल का नाम (सिंक लेबल)</th><th>पैनल लेआउट</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${roles.map((r, i) => {
      const scopeLbl = r.isGuest
        ? '<span class="badge badge-gray">🌐 पब्लिक मोड (बिना लॉगिन)</span>'
        : (r.loginScope === 'admin'
          ? `<span class="badge badge-red">🛡️ एडमिन लेआउट${r.lockedAllTrue ? ' 🔒' : ''}</span>`
          : '<span class="badge badge-blue">👤 यूज़र लेआउट</span>');
      const canDelete = !r.isCore && !r.isGuest && !r.lockedAllTrue;
      return `<tr>
              <td>${i + 1}</td>
              <td><strong>${esc(r.label)}</strong> <code class="muted-note">(${esc(r.key)})</code></td>
              <td>${scopeLbl}</td>
              <td class="table-actions">
                <button type="button" class="btn btn-sm btn-outline-blue" data-edit-role-key="${esc(r.key)}">✎ नाम बदलें</button>
                ${canDelete ? `<button type="button" class="btn btn-sm btn-red" data-del-role-key="${esc(r.key)}">हटाएं</button>` : '<span class="muted-note">मुख्य रोल</span>'}
              </td>
            </tr>`;
    }).join('')}
        </tbody>
      </table>
    `;
  }

  function loadAdminIntoForm(adminId) {
    const a = (db.admins || []).find(x => x.id === adminId);
    if (!a) return;
    populateUserMasterRoleSelect();
    if ($('editAdminId')) $('editAdminId').value = a.id;
    if ($('adminFormHeading')) $('adminFormHeading').textContent = 'एडमिन एडिट करें (' + a.userId + ')';
    $('resetAdminFormBtn')?.classList.remove('hidden');
    if ($('newAdminName')) $('newAdminName').value = a.name || '';
    if ($('newAdminMobile')) $('newAdminMobile').value = a.mobile || '';
    if ($('newAdminId')) $('newAdminId').value = a.userId || '';
    if ($('newAdminPass')) $('newAdminPass').value = a.password || '';
    if ($('newAdminRole')) {
      const selEl = $('newAdminRole');
      const rawRole = a.role || 'Admin';
      const normalizedOpt = resolvePermissionRoleFromUserRole(rawRole);
      selEl.value = Array.from(selEl.options).some(o => o.value === normalizedOpt) ? normalizedOpt : 'Admin';
    }
    if ($('newAdminCity')) $('newAdminCity').value = a.city || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAdminUsersView() {
    populateUserMasterRoleSelect();
    renderRoleSyncManager();
    const wrap = $('adminUsersTableWrap');
    if (!wrap) return;
    wrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>नाम</th><th>User ID</th><th>पासवर्ड</th><th>रोल / शहर</th><th>एक्शन</th></tr></thead>
        <tbody>
          ${db.admins
        .filter(a => a && !/^(dealer|डीलर)/i.test(String(a.role || '').trim()))
        .map(a => {
          const rDef = getRoleDef(a.role);
          const waHref = buildUserCredsWaHref({
            name: a.name,
            userId: a.userId,
            password: a.password,
            roleLabel: rDef.label,
            loginTabLabel: '👤 पोर्टल लॉगिन',
            mobile: a.mobile
          });
          return `<tr>
              <td><strong>${esc(a.name)}</strong>${a.mobile ? `<br><span class="muted-note">📱 ${esc(a.mobile)}</span>` : ''}</td>
              <td><code>${esc(a.userId)}</code></td>
              <td><code>${esc(a.password)}</code></td>
              <td><span class="badge badge-blue">${esc(rDef.label)}</span> ${esc(a.city || '')}</td>
              <td class="table-actions">
                <a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="${esc(waHref)}" title="WhatsApp पर ID व पासवर्ड भेजें">💬 WhatsApp</a>
                <button type="button" class="btn btn-sm btn-outline-blue" data-edit-admin="${esc(a.id)}">✎ एडिट</button>
                ${db.admins.length > 1 ? `<button type="button" class="btn btn-sm btn-red" data-del-admin="${esc(a.id)}">हटाएं</button>` : ''}
              </td>
            </tr>`;
        })
        .join('')}
        </tbody>
      </table>
    `;
  }

  const CUSTOMER_CATEGORY_META = {
    regular: {
      key: 'regular',
      title: '⭐ रेगुलर कस्टमर (Regular Customer)',
      short: '⭐ रेगुलर',
      subTitle: 'रेगुलर कस्टमर'
    },
    irregular: {
      key: 'irregular',
      title: '🔄 इन रेगुलर कस्टमर (Irregular Customer)',
      short: '🔄 इन रेगुलर',
      subTitle: 'इन रेगुलर कस्टमर'
    },
    unknown: {
      key: 'unknown',
      title: '❓ अनजान कस्टमर (Unknown Customer)',
      short: '❓ अनजान',
      subTitle: 'अनजान कस्टमर'
    }
  };

  /** Normalize customer classification into 'regular', 'irregular', or 'unknown'. */
  function normalizeCustomerCategory(rawCat, fallbackRegular) {
    const s = String(rawCat || '').trim().toLowerCase();
    if (s === 'regular' || /^(रेगुलर|yes|true|1)$/i.test(s)) return 'regular';
    if (s === 'irregular' || /^(inregular|in-regular|इन\s*रेगुलर)$/i.test(s)) return 'irregular';
    if (s === 'unknown' || /^(अनजान)$/i.test(s)) return 'unknown';
    return fallbackRegular ? 'regular' : 'unknown';
  }

  /** Resolve a customer's category ('regular' | 'irregular' | 'unknown') across member & reg rows. */
  function getMemberCustomerCategory(mem, regs) {
    const list = Array.isArray(regs) ? regs : [];
    if (mem && String(mem.customerCategory || '').trim()) {
      return normalizeCustomerCategory(mem.customerCategory, !!mem.isRegularClient);
    }
    const regWithCat = list.find(r => r && String(r.customerCategory || '').trim());
    if (regWithCat) {
      return normalizeCustomerCategory(regWithCat.customerCategory, !!regWithCat.isRegularClient);
    }
    const anyReg = !!((mem && mem.isRegularClient) || list.some(r => r && r.isRegularClient));
    return anyReg ? 'regular' : 'unknown';
  }

  /** Update a customer's category across registrations + Party Master and refresh active views. */
  function setMemberCustomerCategoryByKey(mk, nextCatRaw, customToast) {
    const cleanKey = String(mk || '').trim();
    if (!cleanKey) return 'unknown';
    const nextCat = normalizeCustomerCategory(nextCatRaw, false);
    const isReg = nextCat === 'regular';
    const nowIso = new Date().toISOString();

    (db.registrations || []).forEach(r => {
      if (getMemberKeyForReg(r) === cleanKey) {
        r.customerCategory = nextCat;
        r.isRegularClient = isReg;
        r.updatedAt = nowIso;
      }
    });
    (db.members || []).forEach(m => {
      const mmk = String(m.mobile || '').replace(/\D/g, '').slice(-10) || ('ID:' + String(m.id || ''));
      if (mmk === cleanKey) {
        m.customerCategory = nextCat;
        m.isRegularClient = isReg;
        m.updatedAt = nowIso;
      }
    });

    saveDB();
    if (currentView === 'r-workshop') renderWorkshopReportView();
    if (currentView === 'm-member') renderAdminMembersView();
    if (currentView === 'm-customer') renderAdminCustomerMasterView();
    if (currentView === 'r-followup') renderFollowupReportView();
    flashScreen('edit');

    const meta = CUSTOMER_CATEGORY_META[nextCat] || CUSTOMER_CATEGORY_META.unknown;
    showToast(customToast || `✔ कस्टमर श्रेणी अपडेट हुई: ${meta.title}`);
    return nextCat;
  }

  function getMemberMasterRowsWithStats() {
    syncMembersFromRegistrations(db, true);
    const regsByMob = {};
    (db.registrations || []).forEach(r => {
      const m = String(r.mobile || '').replace(/\D/g, '').slice(-10);
      if (!m) return;
      if (!regsByMob[m]) regsByMob[m] = [];
      regsByMob[m].push(r);
    });
    return (db.members || []).map(mem => {
      const mob = String(mem.mobile || '').replace(/\D/g, '').slice(-10);
      const regs = regsByMob[mob] || [];
      const wsCount = regs.length;
      const attendedCount = regs.filter(r => r.status === 'Attended').length;
      const purchased = regs.some(r => !!r.purchased);
      const installed = regs.some(r => !!r.purchased && !!r.softwareInstalled);
      const cityNorm = String(mem.clientCity || '').trim().toUpperCase();
      const stateRaw = String(mem.state || extractStateFromRecord(mem, null)).trim().toUpperCase();
      const stateNorm = formatPartyStateShort(stateRaw);
      const srcNorm = normalizePartyDataSource(mem.dataSource || (wsCount > 0 ? 'WORKSHOP REGISTRATION' : ''));
      const srcMeta = getPartySourceMeta(srcNorm);
      const customerCategory = getMemberCustomerCategory(mem, regs);
      const isRegularClient = customerCategory === 'regular';
      return Object.assign({}, mem, {
        regs,
        wsCount,
        attendedCount,
        purchased,
        installed,
        customerCategory,
        isRegularClient,
        cityNorm,
        stateNorm,
        dataSource: srcNorm,
        sourceLabel: srcMeta.label,
        sourceShort: srcMeta.short,
        sourceStyle: srcMeta.style,
        sourceDetail: String(mem.sourceDetail || '').trim(),
        hasEmail: !!(mem.email && String(mem.email).trim())
      });
    });
  }

  function getFilteredMemberMasterRows(allRows) {
    const q = ($('memberSearchInput')?.value || '').trim().toLowerCase();
    const stFilter = $('memberFilterStatus')?.value || 'all';
    const srcFilter = $('memberFilterSource')?.value || 'all';
    const stateFilter = $('memberFilterState')?.value || 'all';
    const cityFilter = $('memberFilterCity')?.value || 'all';

    return (allRows || []).filter(m => {
      if (stFilter === 'no_email' && m.hasEmail) return false;
      if (stFilter === 'has_email' && !m.hasEmail) return false;
      if (stFilter === 'purchased' && !m.purchased) return false;
      if (stFilter === 'not_purchased' && m.purchased) return false;
      if (stFilter === 'repeat' && m.wsCount < 2) return false;
      if (stFilter === 'regular_client' && !m.isRegularClient) return false;
      if (srcFilter !== 'all' && m.dataSource !== srcFilter) return false;
      if (stateFilter !== 'all' && m.stateNorm !== stateFilter) return false;
      if (cityFilter !== 'all' && m.cityNorm !== cityFilter) return false;
      if (q) {
        const hay = [m.name, m.mobile, m.studio, m.email, m.clientCity, m.stateNorm, m.address, m.businessType, m.sourceLabel, m.sourceDetail, m.userId].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  /** Reset Party Master form inputs and action labels back to default state. */
  function resetMemberFormUI() {
    $('adminMemberForm')?.reset();
    if ($('editMemberId')) $('editMemberId').value = '';
    if ($('memberFormHeading')) $('memberFormHeading').textContent = 'नया पार्टी जोड़ें / एडिट करें';
    $('resetMemberFormBtn')?.classList.add('hidden');
    $('memBizOtherWrap')?.classList.add('hidden');
    if ($('closeMemberFormBtn')) $('closeMemberFormBtn').textContent = '✕ बंद करें';
    if ($('memPin')) $('memPin').value = gen4DigitPin();
    if ($('memState')) $('memState').value = 'CG';
    syncPartySourceDatalists();
    if ($('memDataSource')) $('memDataSource').value = '';
    if ($('memSourceDetail')) $('memSourceDetail').value = '';
    if ($('memIsRegularClient')) $('memIsRegularClient').checked = false;
  }

  /** Return to Follow-up History when Party Master edit was launched from there. */
  function returnToFollowupIfRequested(nextMemberKey) {
    const ret = _partyEditReturnCtx;
    _partyEditReturnCtx = null;
    if (!ret || !ret.view) return false;
    const targetKey = String(nextMemberKey || ret.memberKey || '').trim();
    if (targetKey) selectedFollowupMemberKey = targetKey;
    navigateTo(ret.view);
    return true;
  }

  function loadMemberIntoForm(id) {
    const m = (db.members || []).find(x => x.id === id);
    if (!m) return;
    const fromFollowup = !!(_partyEditReturnCtx && _partyEditReturnCtx.view === 'r-followup');
    $('memberFormCard')?.classList.remove('hidden');
    if ($('toggleMemberFormBtn')) $('toggleMemberFormBtn').textContent = fromFollowup ? '← वापस फॉलोअप (बंद करें)' : '✕ फॉर्म बंद करें';
    if ($('closeMemberFormBtn')) $('closeMemberFormBtn').textContent = fromFollowup ? '← वापस फॉलोअप हिस्ट्री' : '✕ बंद करें';
    if ($('editMemberId')) $('editMemberId').value = m.id;
    if ($('memberFormHeading')) $('memberFormHeading').textContent = 'पार्टी एडिट करें: ' + m.name;
    $('resetMemberFormBtn')?.classList.remove('hidden');
    if ($('memMobile')) $('memMobile').value = m.mobile || '';
    if ($('memName')) $('memName').value = m.name || '';
    if ($('memStudio')) $('memStudio').value = m.studio || '';
    if ($('memAddress')) $('memAddress').value = m.address || '';
    if ($('memCity')) $('memCity').value = m.clientCity || '';
    if ($('memState')) {
      const stRaw = String(m.state || extractStateFromRecord(m, null)).trim().toUpperCase();
      $('memState').value = formatPartyStateShort(stRaw);
    }
    if ($('memEmail')) $('memEmail').value = m.email || '';
    if ($('memPin')) $('memPin').value = m.pin || gen4DigitPin();
    if ($('memDealerId')) $('memDealerId').value = m.dealerId || '';
    if ($('memStatus')) $('memStatus').value = m.status || 'Active';
    syncPartySourceDatalists();
    const curMemSrc = normalizePartyDataSource(m.dataSource || '');
    const memSrcSel = $('memDataSource');
    if (memSrcSel) {
      if (curMemSrc && !Array.from(memSrcSel.options).some(o => o.value.toLowerCase() === curMemSrc.toLowerCase())) {
        memSrcSel.insertAdjacentHTML('beforeend', `<option value="${esc(curMemSrc)}">${esc(curMemSrc)}</option>`);
      }
      memSrcSel.value = curMemSrc;
    }
    if ($('memSourceDetail')) $('memSourceDetail').value = m.sourceDetail || '';
    if ($('memIsRegularClient')) $('memIsRegularClient').checked = !!m.isRegularClient;
    if ($('memNote')) $('memNote').value = m.note || '';

    const bList = Array.isArray(m.businessTypes) && m.businessTypes.length
      ? m.businessTypes
      : String(m.businessType || '').split(',').map(s => s.trim()).filter(Boolean);
    const hasLow = s => bList.some(b => String(b).toLowerCase() === s.toLowerCase());
    document.querySelectorAll('.mem-biz-chk').forEach(chk => {
      if (chk.value === 'Other') {
        chk.checked = bList.some(b => /^Other/i.test(b));
      } else if (chk.value === 'CSC / Online Job') {
        chk.checked = hasLow('CSC / Online Job') || hasLow('ON LINE CSC') || hasLow('Online CSC');
      } else if (chk.value === 'Freelancer') {
        chk.checked = hasLow('Freelancer') || hasLow('Freelancer Photo') || hasLow('Freelancer Video');
      } else {
        chk.checked = hasLow(chk.value);
      }
    });
    const otherEntry = bList.find(b => b.startsWith('Other'));
    const otherText = m.businessOther || (otherEntry ? otherEntry.replace(/^Other\s*\((.*)\)$/i, '$1') : '');
    if ($('memBizOtherChk')?.checked || otherText) {
      if ($('memBizOtherChk')) $('memBizOtherChk').checked = true;
      $('memBizOtherWrap')?.classList.remove('hidden');
      if ($('memBizOtherText')) $('memBizOtherText').value = otherText;
    } else {
      $('memBizOtherWrap')?.classList.add('hidden');
      if ($('memBizOtherText')) $('memBizOtherText').value = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAdminMembersView() {
    const pinInp = $('memPin');
    if (pinInp && !($('editMemberId')?.value || '') && !/^\d{4}$/.test(pinInp.value.trim())) {
      pinInp.value = gen4DigitPin();
    }
    const dSel = $('memDealerId');
    if (dSel) {
      const prevD = dSel.value || '';
      dSel.innerHTML = '<option value="">-- डायरेक्ट / कंपनी --</option>' +
        (db.dealers || []).map(d => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.city)})</option>`).join('');
      if (Array.from(dSel.options).some(o => o.value === prevD)) dSel.value = prevD;
    }

    const allRows = getMemberMasterRowsWithStats();
    const totalMem = allRows.length;
    const purchasedMem = allRows.filter(m => m.purchased).length;
    const withEmailMem = allRows.filter(m => m.hasEmail).length;
    const noEmailMem = totalMem - withEmailMem;
    const repeatMem = allRows.filter(m => m.wsCount > 1).length;
    const regularMem = allRows.filter(m => !!m.isRegularClient).length;

    if ($('memberMasterKpiGrid')) {
      $('memberMasterKpiGrid').innerHTML = `
          <div class="kpi-box" data-mem-kpi-filter="all" style="cursor:pointer;"><div class="kpi-num">${totalMem}</div><div class="kpi-lbl">कुल यूनिक पार्टी</div></div>
          <div class="kpi-box green" data-mem-kpi-filter="purchased" style="cursor:pointer;"><div class="kpi-num">${purchasedMem}</div><div class="kpi-lbl">सॉफ्टवेयर ग्राहक</div></div>
          <div class="kpi-box green" data-mem-kpi-filter="regular_client" style="cursor:pointer;border:1.5px solid #22c55e;background:#f0fdf4;"><div class="kpi-num">${regularMem}</div><div class="kpi-lbl">REGULAR CLIENT</div></div>
          <div class="kpi-box blue" data-mem-kpi-filter="has_email" style="cursor:pointer;"><div class="kpi-num">${withEmailMem}</div><div class="kpi-lbl">ईमेल अपडेटेड</div></div>
          <div class="kpi-box amber" data-mem-kpi-filter="no_email" style="cursor:pointer;"><div class="kpi-num">${noEmailMem}</div><div class="kpi-lbl">ईमेल बाकी (Pending)</div></div>
          <div class="kpi-box" data-mem-kpi-filter="repeat" style="cursor:pointer;"><div class="kpi-num">${repeatMem}</div><div class="kpi-lbl">रिपीट पार्टी (2+ बैच)</div></div>
        `;
    }

    syncPartySourceDatalists();
    const stSel = $('memberFilterState');
    if (stSel) {
      const prevSt = stSel.value || 'all';
      const states = Array.from(new Set(allRows.map(m => m.stateNorm).filter(Boolean))).sort();
      stSel.innerHTML = '<option value="all">राज्य (सभी)</option>' + states.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
      if (Array.from(stSel.options).some(o => o.value === prevSt)) stSel.value = prevSt;
    }
    const cSel = $('memberFilterCity');
    if (cSel) {
      const prevC = cSel.value || 'all';
      const cities = Array.from(new Set(allRows.map(m => m.cityNorm).filter(Boolean))).sort();
      cSel.innerHTML = '<option value="all">शहर (सभी)</option>' + cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      if (Array.from(cSel.options).some(o => o.value === prevC)) cSel.value = prevC;
    }

    const rows = getFilteredMemberMasterRows(allRows);
    if ($('memberFilteredCountBadge')) $('memberFilteredCountBadge').textContent = String(rows.length);

    const wrap = $('adminMembersTableWrap');
    if (!wrap) return;
    if (!rows.length) {
      wrap.innerHTML = '<p class="muted-note">चयनित खोज में कोई पार्टी नहीं मिली।</p>';
      return;
    }

    wrap.innerHTML = `
      <table class="party-grid-table">
        <thead>
          <tr>
            <th class="pg-sr">#</th>
            <th>Studio / Firm</th>
            <th>City</th>
            <th>State</th>
            <th>Type</th>
            <th>Party Name</th>
            <th>Mobile / ID</th>
            <th>PIN</th>
            <th>Address</th>
            <th>Data Source</th>
            <th>E-Mail</th>
            <th>WS</th>
            <th>Buy</th>
            <th>Regular Client</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((m, idx) => {
      const waText = encodeURIComponent(`नमस्ते ${m.name} जी,\nAI POWER ALBUM पोर्टल लॉगिन:\nUser ID: ${m.mobile}\nPIN: ${m.pin}`);
      const studioShow = m.studio ? String(m.studio).trim() : (m.name || '-');
      const cityFull = String(m.clientCity || '-').trim();
      const cityShort = cityFull.length > 20 ? (cityFull.slice(0, 19) + '…') : cityFull;
      const typeShort = String(m.businessType || '-')
        .replace(/Album Designer/gi, 'Designer')
        .replace(/Freelancer/gi, 'FL')
        .replace(/Video Editor/gi, 'Video')
        .replace(/CSC\s*\/\s*Online Job/gi, 'CSC');
      const addrShow = String(m.address || '-').trim();
      const srcTooltip = m.sourceDetail ? `${m.sourceLabel} — ${m.sourceDetail}` : m.sourceLabel;
      const showSrcDet = m.sourceDetail && m.sourceDetail.toLowerCase() !== m.sourceLabel.toLowerCase();
      return `<tr>
              <td class="pg-sr">${idx + 1}</td>
              <td class="pg-clip" title="${esc(studioShow)}"><strong>${esc(studioShow)}</strong></td>
              <td class="pg-city" title="${esc(cityFull)}">${esc(cityShort)}</td>
              <td class="pg-state" title="${esc(m.state || m.stateNorm || '')}">${esc(m.stateNorm || '-')}</td>
              <td class="pg-type" title="${esc(m.businessType || '')}">${esc(typeShort || '-')}</td>
              <td class="pg-clip" title="${esc(m.name || '')}">${esc(m.name || '-')}</td>
              <td><strong>${esc(m.mobile || '-')}</strong></td>
              <td><code>${esc(m.pin || '-')}</code></td>
              <td class="pg-addr" title="${esc(addrShow)}">${esc(addrShow || '-')}</td>
              <td title="${esc(srcTooltip)}"><span class="pg-src-pill" style="${m.sourceStyle}">${esc(m.sourceShort)}</span>${showSrcDet ? ` <strong>${esc(m.sourceDetail)}</strong>` : ''}</td>
              <td class="pg-email" title="${esc(m.email || '')}">${m.hasEmail ? `<span style="color:#15803d;font-weight:700;">${esc(m.email)}</span>` : '<span style="color:#b45309;">Pending</span>'}</td>
              <td class="pg-center">${m.wsCount > 0 ? m.wsCount : '0'}</td>
              <td class="pg-center">${m.purchased ? '<span style="color:#16a34a;font-weight:800;">✔</span>' : '<span style="color:#94a3b8;">-</span>'}</td>
              <td class="pg-center">
                <button type="button" class="${m.isRegularClient ? 'ws-grid-tick-btn' : 'ws-grid-mark-btn'}" data-toggle-member-regular="${esc(m.id)}" title="${m.isRegularClient ? 'Regular Client सक्रिय (हटाने हेतु क्लिक करें)' : (m.customerCategory === 'irregular' ? 'इन रेगुलर कस्टमर (Regular बनाने हेतु क्लिक करें)' : 'Regular Client चिह्नित करें')}">
                  ${m.isRegularClient ? '✔' : (m.customerCategory === 'irregular' ? 'In-Reg' : 'Mark Regular')}
                </button>
              </td>
              <td class="pg-center">${m.status === 'Inactive' ? '<span style="color:#dc2626;font-weight:800;">OFF</span>' : '<span style="color:#16a34a;font-weight:800;">✔</span>'}</td>
              <td>
                <button type="button" class="pg-act-btn" data-edit-member="${esc(m.id)}" title="विवरण/सोर्स एडिट करें">✎</button>
                <button type="button" class="pg-act-btn" data-open-followup="${esc(m.mobile || ('ID:' + m.id))}" title="पार्टी हिस्ट्री व फॉलोअप">👁️</button>
                ${m.mobile ? `<a class="pg-act-btn" target="_blank" rel="noopener" href="https://wa.me/91${esc(m.mobile)}?text=${waText}" title="WhatsApp पर ID/PIN भेजें" style="background:#dcfce7;color:#166534;">WA</a>` : ''}
                <button type="button" class="pg-act-btn" data-del-member="${esc(m.id)}" title="पार्टी हटाएं" style="color:#dc2626;">🗑</button>
              </td>
            </tr>`;
    }).join('')}
        </tbody>
      </table>
    `;
  }

  /** Filter Customer Master rows by active sub-title tab and search/city/source filters. */
  function getFilteredCustomerMasterRows(allRows, catKey) {
    const q = ($('custMasterSearchInput')?.value || '').trim().toLowerCase();
    const cityF = $('custMasterCityFilter')?.value || 'all';
    const srcF = $('custMasterSourceFilter')?.value || 'all';
    const activeCat = normalizeCustomerCategory(catKey || activeCustomerMasterTab, false);

    return (allRows || []).filter(m => {
      if (m.customerCategory !== activeCat) return false;
      if (cityF !== 'all' && m.cityNorm !== cityF) return false;
      if (srcF !== 'all' && String(m.dataSource || '') !== srcF) return false;
      if (q) {
        const hay = [m.name, m.mobile, m.studio, m.clientCity, m.stateNorm, m.address, m.sourceLabel, m.sourceDetail, m.note].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  /** Render Master Setup -> Customer Master with 3 Sub-Titles (Regular, Irregular, Unknown). */
  function renderAdminCustomerMasterView() {
    syncPartySourceDatalists();
    const allRows = getMemberMasterRowsWithStats();

    const regCount = allRows.filter(m => m.customerCategory === 'regular').length;
    const irrCount = allRows.filter(m => m.customerCategory === 'irregular').length;
    const unkCount = allRows.filter(m => m.customerCategory === 'unknown').length;
    if ($('cmCountRegular')) $('cmCountRegular').textContent = String(regCount);
    if ($('cmCountIrregular')) $('cmCountIrregular').textContent = String(irrCount);
    if ($('cmCountUnknown')) $('cmCountUnknown').textContent = String(unkCount);

    document.querySelectorAll('#custMasterSubTabs [data-cmtab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cmtab') === activeCustomerMasterTab);
    });
    const activeMeta = CUSTOMER_CATEGORY_META[activeCustomerMasterTab] || CUSTOMER_CATEGORY_META.regular;
    if ($('custMasterSubTitleLabel')) $('custMasterSubTitleLabel').textContent = activeMeta.title;
    if ($('cmCategory') && $('custMasterAddCard')?.classList.contains('hidden')) {
      $('cmCategory').value = activeCustomerMasterTab;
    }

    const cSel = $('custMasterCityFilter');
    if (cSel) {
      const prevC = cSel.value || 'all';
      const cities = Array.from(new Set(allRows.map(m => m.cityNorm).filter(Boolean))).sort();
      cSel.innerHTML = '<option value="all">शहर (सभी)</option>' + cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      if (Array.from(cSel.options).some(o => o.value === prevC)) cSel.value = prevC;
    }

    const sSel = $('custMasterSourceFilter');
    if (sSel) {
      const prevS = sSel.value || 'all';
      const srcList = getPartySourcesMasterList(db);
      sSel.innerHTML = '<option value="all">डेटा सोर्स (सभी)</option>' + srcList.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
      if (Array.from(sSel.options).some(o => o.value === prevS)) sSel.value = prevS;
    }

    const filtered = getFilteredCustomerMasterRows(allRows, activeCustomerMasterTab);
    const limitRaw = $('custMasterLimitSelect')?.value || '10';
    const pager = paginateReportRows(filtered, limitRaw, customerMasterPage);
    customerMasterPage = pager.page;
    const shownRows = pager.shown;
    if ($('custMasterCountBadge')) {
      $('custMasterCountBadge').textContent = formatPagedCountLabel(pager);
    }
    renderListPagerBar($('custMasterPagerBar'), 'custmaster', pager);

    const wrap = $('custMasterTableWrap');
    if (!wrap) return;
    if (!shownRows.length) {
      wrap.innerHTML = `<p class="muted-note" style="padding:12px;">सब टाइटल <strong>${esc(activeMeta.title)}</strong> में अभी कोई कस्टमर नहीं है। अन्य सब टाइटल या "➕ कस्टमर जोड़ें" से कस्टमर सेट करें।</p>`;
      return;
    }

    wrap.innerHTML = `
      <table class="party-grid-table">
        <thead>
          <tr>
            <th class="pg-sr">#</th>
            <th>Studio / Firm</th>
            <th>Name</th>
            <th>Mobile / ID</th>
            <th>City</th>
            <th>Address</th>
            <th>Data Source</th>
            <th>सब टाइटल / श्रेणी चुनें</th>
            <th>Follow-up</th>
          </tr>
        </thead>
        <tbody>
          ${shownRows.map((m, idx) => {
      const mk = String(m.mobile || '').replace(/\D/g, '').slice(-10) || ('ID:' + String(m.id || ''));
      const studioShow = m.studio ? String(m.studio).trim() : (m.name || '-');
      const cityFull = String(m.clientCity || '-').trim();
      const cityShort = cityFull.length > 20 ? (cityFull.slice(0, 19) + '…') : cityFull;
      const addrShow = String(m.address || '-').trim();
      const showSrcDet = m.sourceDetail && m.sourceDetail.toLowerCase() !== m.sourceLabel.toLowerCase();
      const cat = m.customerCategory;
      return `<tr>
              <td class="pg-sr">${pager.startIdx + idx + 1}</td>
              <td class="pg-clip" title="${esc(studioShow)}"><strong>${esc(studioShow)}</strong></td>
              <td class="pg-clip" title="${esc(m.name || '')}">${esc(m.name || '-')}</td>
              <td><strong>${esc(m.mobile || '-')}</strong></td>
              <td class="pg-city" title="${esc(cityFull)}">${esc(cityShort)}${m.stateNorm ? ` (${esc(m.stateNorm)})` : ''}</td>
              <td class="pg-addr" title="${esc(addrShow)}">${esc(addrShow || '-')}</td>
              <td><span class="pg-src-pill" style="${m.sourceStyle}">${esc(m.sourceShort)}</span>${showSrcDet ? ` <strong>${esc(m.sourceDetail)}</strong>` : ''}</td>
              <td>
                <div class="cm-cat-switch">
                  <button type="button" class="cm-cat-btn is-reg${cat === 'regular' ? ' active' : ''}" data-set-cust-cat="${esc(mk)}:regular">⭐ रेगुलर</button>
                  <button type="button" class="cm-cat-btn is-irr${cat === 'irregular' ? ' active' : ''}" data-set-cust-cat="${esc(mk)}:irregular">🔄 इन रेगुलर</button>
                  <button type="button" class="cm-cat-btn is-unk${cat === 'unknown' ? ' active' : ''}" data-set-cust-cat="${esc(mk)}:unknown">❓ अनजान</button>
                </div>
              </td>
              <td class="pg-center">
                <button type="button" class="pg-act-btn" data-open-followup="${esc(mk)}" title="फॉलोअप व कॉल हिस्ट्री खोलें">👁️ फॉलोअप</button>
              </td>
            </tr>`;
    }).join('')}
        </tbody>
      </table>
    `;
  }

  function renderAdminRegMasterView() {
    const wrap = $('regMasterContent');
    if (!wrap) return;
    const cfg = getRegMasterCfg();
    const renderToggleRow = (key, label, checked, sub) => `
      <label class="regm-toggle-row${sub ? ' is-sub' : ''}" style="cursor:pointer;">
        <span>${label}</span>
        <input type="checkbox" data-regm-bool="${esc(key)}" ${checked ? 'checked' : ''} />
      </label>
    `;

    const fieldRowsHtml = REGM_FIELD_DEFS.map(fd => {
      const f = (cfg.fields && cfg.fields[fd.key]) || { show: true, req: false };
      return `<tr>
        <td><strong>${esc(fd.label)}</strong></td>
        <td style="text-align:center;">
          <input type="checkbox" data-regm-field-show="${esc(fd.key)}" ${f.show ? 'checked' : ''} />
        </td>
        <td style="text-align:center;">
          <input type="checkbox" data-regm-field-req="${esc(fd.key)}" ${f.req ? 'checked' : ''} ${!f.show ? 'disabled' : ''} />
        </td>
      </tr>`;
    }).join('');

    const bizChipsHtml = REGM_BIZ_CHIPS.map(ch => {
      const isOn = cfg.bizOptions[ch.key] !== false;
      return `<label class="regm-chip-toggle ${isOn ? 'is-on' : ''}">
        <input type="checkbox" data-regm-biz="${esc(ch.key)}" ${isOn ? 'checked' : ''} />
        <span>${esc(ch.label)}</span>
      </label>`;
    }).join('');

    const upcomingWs = sortedWorkshops((db.workshops || []).filter(w => isWsFutureOrToday(w)));
    const allWsForDefault = sortedWorkshops(db.workshops || []);
    const stateOptions = Array.from(($('regClientState') && $('regClientState').options) || [])
      .filter(o => o.value)
      .map(o => `<option value="${esc(o.value)}" ${cfg.defaultState === o.value ? 'selected' : ''}>${esc(o.textContent)}</option>`)
      .join('');

    const catPillsHtml = (db.categories || []).map(cat => {
      const on = cat.enabled !== false;
      return `<button type="button" class="btn btn-sm ${on ? 'btn-success' : 'btn-outline-dark'}" data-regm-toggle-cat="${esc(cat.id)}">${on ? '✔ चालू:' : '✖ बंद:'} ${esc(cat.name)}</button>`;
    }).join('');

    const wsControlRowsHtml = (upcomingWs.length ? upcomingWs : allWsForDefault.slice(0, 10)).map(w => {
      const open = isWsOpen(w);
      const cat = getWorkshopCategory(w);
      return `<tr>
        <td><strong>${esc(fmtDateIN(w.date))}</strong><br><span class="muted-note">${esc(w.time)}</span></td>
        <td><strong>${esc(w.city)}</strong><br><span class="muted-note">${esc(w.venue)}</span></td>
        <td>${esc(w.title)}</td>
        <td>${cat ? esc(cat.name) : esc(w.mode)}</td>
        <td><span class="badge ${open ? 'badge-green' : 'badge-red'}">${open ? 'चालू (Open)' : esc(w.status || 'Closed')}</span></td>
        <td>
          <button type="button" class="btn btn-sm ${open ? 'btn-red' : 'btn-success'}" data-regm-toggle-ws="${esc(w.id)}">
            ${open ? '⏸ बंद करें' : '▶ चालू करें'}
          </button>
        </td>
      </tr>`;
    }).join('');

    wrap.innerHTML = `
      <div class="regm-grid">
        <div class="regm-card">
          <h3 class="regm-card-title">🎛️ मुख्य नियंत्रण व सुविधा बटन (Form &amp; Facilities)</h3>
          ${renderToggleRow('formEnabled', '<strong>ऑनलाइन रजिस्ट्रेशन फॉर्म चालू रखें (ON / OFF)</strong>', cfg.formEnabled, false)}
          <div class="form-group mt-6 mb-8">
            <label for="regmPausedMsgInput" style="font-size:12px;">फॉर्म बंद (OFF) रहने पर दिखने वाला संदेश:</label>
            <input id="regmPausedMsgInput" type="text" value="${esc(cfg.pausedMessage)}" />
          </div>
          ${renderToggleRow('showWorkshopsListBtn', '📅 "वर्कशॉप व मास्टर क्लास सूची देखें" बटन दिखाएं', cfg.showWorkshopsListBtn, false)}
          ${renderToggleRow('allowPassFeature', '🎫 ई-पास निकालने व QR की सुविधा चालू रखें', cfg.allowPassFeature, false)}
          ${renderToggleRow('showQuickPassBtn', '🔍 "सीधे ई-पास निकालें" बटन दिखाएं', cfg.showQuickPassBtn, true)}
          ${renderToggleRow('autoOpenPassOnSubmit', '🪪 रजिस्ट्रेशन होते ही ई-पास पॉपअप अपने आप खोलें', cfg.autoOpenPassOnSubmit, true)}
          ${renderToggleRow('showRefreshBtn', '🔄 फॉर्म में "रिफ्रेश करें" बटन दिखाएं', cfg.showRefreshBtn, false)}
          ${renderToggleRow('enableRepeatLookup', '🔁 रिपीट मेंबर ऑटो-डेटा व जानकारी सूचना दिखाएं', cfg.enableRepeatLookup, false)}
        </div>

        <div class="regm-card">
          <h3 class="regm-card-title">📝 कौन-सा डेटा लेना है / नहीं लेना है (Fields ON / OFF)</h3>
          <div class="table-responsive">
            <table class="data-table">
              <thead><tr><th>फ़ील्ड</th><th style="text-align:center;">दिखाएं (ON/OFF)</th><th style="text-align:center;">अनिवार्य (*)</th></tr></thead>
              <tbody>${fieldRowsHtml}</tbody>
            </table>
          </div>
          <div class="mt-8">
            ${renderToggleRow('showEmailHint', '💡 ईमेल के नीचे हेल्प टिप दिखाएं', cfg.showEmailHint, false)}
            <div class="form-group mt-6 mb-8">
              <label for="regmDefaultState" style="font-size:12px;">डिफ़ॉल्ट राज्य (यदि स्टेट फ़ील्ड बंद हो):</label>
              <select id="regmDefaultState">${stateOptions || '<option value="CHHATTISGARH">छत्तीसगढ़ (Chhattisgarh)</option>'}</select>
            </div>
            <div style="font-size:12.5px;font-weight:700;color:#1e3a8a;">💼 Business Type विकल्प अलग से ON / OFF करें:</div>
            <div class="regm-chips-grid">${bizChipsHtml}</div>
          </div>
        </div>

        <div class="regm-card">
          <h3 class="regm-card-title">🔐 यूज़र आईडी व प्रोग्राम / वर्कशॉप नियंत्रण</h3>
          ${renderToggleRow('showCredentialsBox', '<strong>यूज़र आईडी एवं पासवर्ड बॉक्स दिखाएं</strong>', cfg.showCredentialsBox, false)}
          ${renderToggleRow('showUserIdField', '👤 यूज़र आईडी फ़ील्ड दिखाएं', cfg.showUserIdField, true)}
          ${renderToggleRow('showPinField', '🔑 4-अंक पासवर्ड (PIN) व डाइस बटन दिखाएं', cfg.showPinField, true)}
          <div style="margin:10px 0 6px;border-top:1px dashed #cbd5e1;padding-top:8px;">
            ${renderToggleRow('showWorkshopBox', '<strong>प्रोग्राम / वर्कशॉप चयन बॉक्स दिखाएं</strong>', cfg.showWorkshopBox, false)}
            ${renderToggleRow('showRegSysDate', '🗓️ रजिस्ट्रेशन दिनांक (सिस्टम डेट) दिखाएं', cfg.showRegSysDate, true)}
            ${renderToggleRow('showWsCity', '🏙️ शहर / बैच चयन दिखाएं', cfg.showWsCity, true)}
            ${renderToggleRow('showWsCategory', '📂 कैटेगरी चुनें दिखाएं', cfg.showWsCategory, true)}
            ${renderToggleRow('showWsDate', '📅 डेट (दिनांक) दिखाएं', cfg.showWsDate, true)}
            ${renderToggleRow('showWsTime', '⏰ समय चुनें दिखाएं', cfg.showWsTime, true)}
            ${renderToggleRow('showWsSummary', '📋 नीचे चयनित वर्कशॉप विवरण कार्ड दिखाएं', cfg.showWsSummary, false)}
          </div>
          <div class="form-group mt-8 mb-0">
            <label for="regmDefaultWsSelect" style="font-size:12px;">डिफ़ॉल्ट वर्कशॉप (यदि चयन बॉक्स/शहर बंद हो तब स्वतः यही जुड़ेगी):</label>
            <select id="regmDefaultWsSelect">
              <option value="">🌐 ऑटो (पहली चालू आगामी वर्कशॉप)</option>
              ${allWsForDefault.map(w => `<option value="${esc(w.id)}" ${cfg.defaultWorkshopId === w.id ? 'selected' : ''}>${esc(w.city)} (${esc(fmtDateIN(w.date))}) — ${esc(w.title)}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="regm-card mt-12">
        <div class="regm-card-title">
          <span>📅 किस वर्कशॉप / कैटेगरी को अभी लेना है या बंद करना है (तुरंत ON / OFF)</span>
          <button type="button" class="btn btn-sm btn-outline-blue" data-jump="m-workshop">वर्कशॉप मास्टर खोलें →</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          <span class="muted-note" style="align-self:center;font-weight:700;">कैटेगरी कंट्रोल:</span>
          ${catPillsHtml}
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead><tr><th>दिनांक व समय</th><th>शहर / स्थान</th><th>कार्यक्रम</th><th>कैटेगरी</th><th>स्थिति</th><th>रजिस्ट्रेशन चालू / बंद</th></tr></thead>
            <tbody>${wsControlRowsHtml || '<tr><td colspan="6" class="muted-note">कोई वर्कशॉप उपलब्ध नहीं है।</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /** Compress image file to compact DataURL or read small non-image file (PDF <= 250KB). */
  function compressImageToDataUrl(file, maxDim = 900, quality = 0.78) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('कोई फ़ाइल नहीं चुनी गई।'));
        return;
      }
      const mime = String(file.type || '').toLowerCase();
      const name = String(file.name || 'file');
      if (mime.startsWith('image/')) {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('इमेज पढ़ी नहीं जा सकी।'));
        reader.onload = ev => {
          const img = new Image();
          img.onerror = () => resolve({ name, mimeType: mime, dataUrl: ev.target.result });
          img.onload = () => {
            try {
              const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
              const w = Math.max(1, Math.round(img.width * scale));
              const h = Math.max(1, Math.round(img.height * scale));
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, w, h);
              const outMime = mime === 'image/png' ? 'image/png' : 'image/jpeg';
              const dataUrl = canvas.toDataURL(outMime, quality);
              resolve({ name, mimeType: outMime, dataUrl });
            } catch (err) {
              resolve({ name, mimeType: mime, dataUrl: ev.target.result });
            }
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
        return;
      }
      if (file.size > 260 * 1024) {
        reject(new Error('250KB से बड़ी PDF/MP4 सीधे सेव नहीं की जा सकती — कृपया नीचे URL बॉक्स में लिंक डालें (या Follow-up में Attach Image से सीधे भेजें)।'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('फ़ाइल पढ़ी नहीं जा सकी।'));
      reader.onload = ev => resolve({ name, mimeType: mime || 'application/octet-stream', dataUrl: ev.target.result });
      reader.readAsDataURL(file);
    });
  }

  /** Convert an image DataURL/URL into a PNG Blob suitable for Clipboard API pasting. */
  function dataUrlToPngBlob(srcUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onerror = () => reject(new Error('PNG कॉपी नहीं बन सकी।'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width || 1;
          canvas.height = img.height || 1;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error('Blob निर्माण विफल।'));
          }, 'image/png');
        } catch (err) {
          reject(err);
        }
      };
      img.src = srcUrl;
    });
  }

  function getNextWaTplCode(list, prefix) {
    let maxNum = 0;
    (list || []).forEach(it => {
      const m = String((it && it.code) || '').match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, Number(m[1]) || 0);
    });
    return `${prefix}-${maxNum + 1}`;
  }

  function resetWaTextTplForm() {
    $('waTextTplForm')?.reset();
    if ($('editWaTextTplId')) $('editWaTextTplId').value = '';
    if ($('waTextTplHeading')) $('waTextTplHeading').textContent = '📝 टेक्स्ट मैसेज मास्टर (Text Messages)';
    $('resetWaTextTplBtn')?.classList.add('hidden');
    if ($('waTextTplCode')) $('waTextTplCode').value = getNextWaTplCode(db.waTextTemplates, 'MSG');
  }

  function resetWaMediaTplForm() {
    $('waMediaTplForm')?.reset();
    _waMasterDraftFile = null;
    if ($('editWaMediaTplId')) $('editWaMediaTplId').value = '';
    if ($('waMediaTplHeading')) $('waMediaTplHeading').textContent = '🖼️ फ़ाइल / टेम्पलेट मास्टर (Image / PDF / Media)';
    $('resetWaMediaTplBtn')?.classList.add('hidden');
    if ($('waMediaTplCode')) $('waMediaTplCode').value = getNextWaTplCode(db.waMediaTemplates, 'FILE');
    const prevBox = $('waMediaTplPreviewBox');
    if (prevBox) {
      prevBox.classList.add('hidden');
      prevBox.innerHTML = '';
    }
  }

  function renderWaMasterMediaPreview(box, info) {
    if (!box) return;
    if (!info || (!info.dataUrl && !info.fileUrl && !info.fileName)) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    const isImg = (info.mimeType || '').startsWith('image/') && info.dataUrl;
    box.classList.remove('hidden');
    box.innerHTML = `
      ${isImg ? `<img class="wa-tpl-thumb" src="${info.dataUrl}" alt="" />` : '<span style="font-size:20px;">📎</span>'}
      <div style="flex:1;min-width:0;">
        <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(info.name || info.fileName || 'चयनित फ़ाइल')}</div>
        ${info.fileUrl ? `<div class="muted-note" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🔗 ${esc(info.fileUrl)}</div>` : ''}
      </div>
    `;
  }

  function loadWaTextTplIntoForm(id) {
    const t = (db.waTextTemplates || []).find(x => x.id === id);
    if (!t) return;
    if ($('editWaTextTplId')) $('editWaTextTplId').value = t.id;
    if ($('waTextTplHeading')) $('waTextTplHeading').textContent = 'मैसेज एडिट करें: ' + (t.code || t.title);
    $('resetWaTextTplBtn')?.classList.remove('hidden');
    if ($('waTextTplCode')) $('waTextTplCode').value = t.code || '';
    if ($('waTextTplTitle')) $('waTextTplTitle').value = t.title || '';
    if ($('waTextTplBody')) $('waTextTplBody').value = t.text || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function loadWaMediaTplIntoForm(id) {
    const m = (db.waMediaTemplates || []).find(x => x.id === id);
    if (!m) return;
    if ($('editWaMediaTplId')) $('editWaMediaTplId').value = m.id;
    if ($('waMediaTplHeading')) $('waMediaTplHeading').textContent = 'फ़ाइल एडिट करें: ' + (m.code || m.title);
    $('resetWaMediaTplBtn')?.classList.remove('hidden');
    if ($('waMediaTplCode')) $('waMediaTplCode').value = m.code || '';
    if ($('waMediaTplTitle')) $('waMediaTplTitle').value = m.title || '';
    if ($('waMediaTplUrlInput')) $('waMediaTplUrlInput').value = m.fileUrl || '';
    _waMasterDraftFile = m.fileDataUrl
      ? { name: m.fileName || 'saved-file', mimeType: m.mimeType || 'image/jpeg', dataUrl: m.fileDataUrl }
      : null;
    renderWaMasterMediaPreview($('waMediaTplPreviewBox'), {
      name: m.fileName,
      mimeType: m.mimeType,
      dataUrl: m.fileDataUrl,
      fileUrl: m.fileUrl
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAdminWaMasterView() {
    const textList = (db.waTextTemplates || []).filter(t => t && !t.deleted);
    const mediaList = (db.waMediaTemplates || []).filter(m => m && !m.deleted);

    if ($('waTextTplCode') && !($('editWaTextTplId')?.value || '') && !($('waTextTplCode')?.value || '').trim()) {
      $('waTextTplCode').value = getNextWaTplCode(textList, 'MSG');
    }
    if ($('waMediaTplCode') && !($('editWaMediaTplId')?.value || '') && !($('waMediaTplCode')?.value || '').trim()) {
      $('waMediaTplCode').value = getNextWaTplCode(mediaList, 'FILE');
    }

    const tw = $('waTextTplTableWrap');
    if (tw) {
      tw.innerHTML = textList.length
        ? `<table class="data-table">
            <thead><tr><th>कोड</th><th>नाम / विषय</th><th>मैसेज प्रीव्यू</th><th>एक्शन</th></tr></thead>
            <tbody>
              ${textList.map(t => `<tr>
                <td><span class="badge badge-blue">${esc(t.code || '-')}</span></td>
                <td><strong>${esc(t.title || '-')}</strong></td>
                <td style="max-width:220px;white-space:normal;font-size:11.5px;">${esc((t.text || '').slice(0, 120))}${(t.text || '').length > 120 ? '…' : ''}</td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-wa-text="${esc(t.id)}">✎</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-wa-text="${esc(t.id)}">🗑️</button>
                </td>
              </tr>`).join('')}
            </tbody>
          </table>`
        : '<p class="muted-note">अभी कोई टेक्स्ट मैसेज सेव नहीं है। ऊपर फॉर्म से MSG-1 जोड़ें।</p>';
    }

    const mw = $('waMediaTplTableWrap');
    if (mw) {
      mw.innerHTML = mediaList.length
        ? `<table class="data-table">
            <thead><tr><th>कोड</th><th>फ़ाइल नाम / विषय</th><th>प्रीव्यू</th><th>एक्शन</th></tr></thead>
            <tbody>
              ${mediaList.map(m => {
          const isImg = m.fileDataUrl && String(m.mimeType || '').startsWith('image/');
          return `<tr>
                <td><span class="badge badge-green">${esc(m.code || '-')}</span></td>
                <td><strong>${esc(m.title || '-')}</strong><br><span class="muted-note">${esc(m.fileName || (m.fileUrl ? 'URL Link' : '-'))}</span></td>
                <td>${isImg ? `<img class="wa-tpl-thumb" src="${m.fileDataUrl}" alt="" />` : (m.fileUrl ? `<a href="${esc(m.fileUrl)}" target="_blank" rel="noopener">🔗 लिंक खोलें</a>` : '📎 फ़ाइल')}</td>
                <td class="table-actions">
                  <button type="button" class="btn btn-sm btn-outline-blue" data-edit-wa-media="${esc(m.id)}">✎</button>
                  <button type="button" class="btn btn-sm btn-red" data-del-wa-media="${esc(m.id)}">🗑️</button>
                </td>
              </tr>`;
        }).join('')}
            </tbody>
          </table>`
        : '<p class="muted-note">अभी कोई फ़ाइल टेम्पलेट सेव नहीं है। ऊपर फॉर्म से FILE-1 जोड़ें।</p>';
    }
  }

  function applyWaPlaceholders(rawText, g) {
    if (!rawText) return '';
    return String(rawText)
      .replace(/\{name\}/gi, (g && g.name) || '')
      .replace(/\{studio\}/gi, (g && (g.studio || g.name)) || '')
      .replace(/\{city\}/gi, (g && g.city && g.city !== '-') ? g.city : '')
      .replace(/\{mobile\}/gi, (g && g.mobile) || '');
  }

  /** Build default WhatsApp greeting with Dear Sir, studio name, and client name. */
  function getDefaultFuWaGreeting(g) {
    if (!g) return "Dear Sir,\n\n";
    const name = String(g.name || '').trim();
    const studio = String(g.studio || '').trim();
    const cleanName = (name && name !== '-') ? name : '';
    const cleanStudio = (studio && studio !== '-') ? studio : '';
    let identity = '';
    if (cleanStudio && cleanName && cleanStudio.toLowerCase() !== cleanName.toLowerCase()) {
      identity = `${cleanStudio} (${cleanName})`;
    } else {
      identity = cleanStudio || cleanName;
    }
    return identity ? `Dear Sir,\n${identity},\n\n` : "Dear Sir,\n\n";
  }

  /** Return true when selected WhatsApp attachment is an image (by MIME, dataUrl, or extension). */
  function isFuImageMedia(media) {
    if (!media || media.sourceType === 'none') return false;
    const mime = String(media.mimeType || '').toLowerCase();
    const dataUrl = String(media.dataUrl || '');
    const name = String(media.name || '');
    return mime.startsWith('image/')
      || /^data:image\//i.test(dataUrl)
      || /\.(png|jpe?g|webp|gif|bmp)$/i.test(name);
  }

  /** Pre-convert selected image to PNG Blob so clipboard copy works synchronously on Send click. */
  function warmFuMediaPngBlob(media) {
    if (!isFuImageMedia(media) || (!media.dataUrl && !media.fileObj)) {
      _fuPrebuiltPngCache = { key: '', blob: null, promise: null };
      return null;
    }
    const key = `${media.sourceType}:${media.id || ''}:${media.name || ''}:${media.dataUrl ? media.dataUrl.slice(0, 64) : (media.fileObj ? media.fileObj.size : 0)}`;
    if (_fuPrebuiltPngCache.key === key && (_fuPrebuiltPngCache.blob || _fuPrebuiltPngCache.promise)) {
      return _fuPrebuiltPngCache.promise || Promise.resolve(_fuPrebuiltPngCache.blob);
    }
    const p = (async () => {
      const srcUrl = media.dataUrl || URL.createObjectURL(media.fileObj);
      try {
        const blob = await dataUrlToPngBlob(srcUrl);
        if (_fuPrebuiltPngCache.key === key) _fuPrebuiltPngCache.blob = blob;
        return blob;
      } finally {
        if (!media.dataUrl) URL.revokeObjectURL(srcUrl);
      }
    })().catch(() => null);
    _fuPrebuiltPngCache = { key, blob: null, promise: p };
    return p;
  }

  /** Build a File object with proper extension and MIME type for Web Share API. */
  async function buildFuShareFile(media) {
    if (!media || media.sourceType === 'none') return null;
    let blob = media.fileObj || null;
    let mime = String(media.mimeType || (blob && blob.type) || '').toLowerCase();
    if (!blob && media.dataUrl) {
      const resp = await fetch(media.dataUrl);
      blob = await resp.blob();
      if (!mime) mime = String(blob.type || '').toLowerCase();
    }
    if (!blob) return null;
    const extByMime = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'application/pdf': '.pdf',
      'video/mp4': '.mp4'
    };
    let fileName = String(media.name || media.title || 'attachment').trim().replace(/[\\/:*?"<>|]+/g, '_');
    const expectedExt = extByMime[mime] || '';
    if (expectedExt && !/\.[a-z0-9]{2,5}$/i.test(fileName)) {
      fileName += expectedExt;
    }
    return new File([blob], fileName, { type: mime || blob.type || 'application/octet-stream' });
  }

  function getActiveFuSelectedMedia() {
    if (_fuWaLocalFileState) {
      return Object.assign({ sourceType: 'local' }, _fuWaLocalFileState);
    }
    if (activeFuWaMediaTplId) {
      const m = (db.waMediaTemplates || []).find(x => x && !x.deleted && x.id === activeFuWaMediaTplId);
      if (m) {
        return {
          sourceType: 'master',
          id: m.id,
          code: m.code || '',
          title: m.title || '',
          name: m.fileName || m.title || 'template',
          mimeType: m.mimeType || '',
          dataUrl: m.fileDataUrl || '',
          fileUrl: m.fileUrl || ''
        };
      }
    }
    return { sourceType: 'none' };
  }

  function renderFuSelectedMediaPreviewHtml(media) {
    if (!media || media.sourceType === 'none') {
      return '<span class="muted-note" style="font-size:11px;">कोई फ़ाइल चयनित नहीं (वैकल्पिक — डिवाइस या ऊपर फ़ाइल मास्टर से चुनें)</span>';
    }
    const labelPrefix = media.sourceType === 'local'
      ? '<span class="badge badge-blue">डिवाइस फ़ाइल</span>'
      : `<span class="badge badge-green">मास्टर [${esc(media.code || 'FILE')}]</span>`;
    const isImg = isFuImageMedia(media);
    const hasImgData = isImg && !!(media.dataUrl || media.fileObj);
    const canWebShare = !!(typeof navigator !== 'undefined' && navigator.share && navigator.canShare && (media.fileObj || media.dataUrl));
    const hintText = media.fileUrl
      ? '🔗 फ़ाइल लिंक मैसेज के साथ ऑटो-जुड़कर जाएगा।'
      : (hasImgData
        ? '📋 भेजने पर इमेज कॉपी होकर WhatsApp खुलेगी — चैट में Ctrl + V दबाएं।'
        : '⚠️ WhatsApp वेब (wa.me) बिना URL लिंक के PDF/MP4 सीधे अटैच नहीं करता — चैट खुलने पर ड्रैग/अटैच करें या फ़ाइल मास्टर में URL डालें।');

    return `
      <div style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:0;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${isImg && media.dataUrl ? `<img class="wa-tpl-thumb" src="${media.dataUrl}" alt="" />` : '<span style="font-size:16px;">📎</span>'}
          <div style="min-width:0;flex:1;">
            <div>${labelPrefix} <strong>${esc(media.title || media.name || 'फ़ाइल')}</strong></div>
            ${media.name && media.title && media.name !== media.title ? `<div class="muted-note" style="font-size:10.5px;">${esc(media.name)}</div>` : ''}
          </div>
          ${hasImgData ? '<button type="button" class="pg-act-btn" data-fu-copy-media="1" title="इमेज क्लिपबोर्ड में कॉपी करें">📋 कॉपी</button>' : ''}
          ${canWebShare ? '<button type="button" class="pg-act-btn" data-fu-share-media="1" title="सिस्टम शेयर शीट से फ़ाइल शेयर करें">📤 शेयर</button>' : ''}
          <button type="button" class="pg-act-btn" data-fu-clear-media="1" title="चुनी हुई फ़ाइल हटाएं" style="color:#dc2626;">✕ हटाएं</button>
        </div>
        <div class="muted-note" style="font-size:10.5px;line-height:1.3;color:${media.fileUrl || hasImgData ? '#0369a1' : '#b45309'};">${hintText}</div>
      </div>
    `;
  }

  /** Copy current Follow-up WhatsApp image to system clipboard preserving user gesture when prebuilt. */
  async function copyFuMediaImageToClipboard(media) {
    if (!isFuImageMedia(media) || (!media.dataUrl && !media.fileObj)) return false;
    if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') return false;
    try {
      let pngBlob = _fuPrebuiltPngCache.blob;
      if (!pngBlob) {
        const p = warmFuMediaPngBlob(media);
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': p })]);
          return true;
        } catch (promiseItemErr) {
          pngBlob = await p;
        }
      }
      if (pngBlob) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
        return true;
      }
    } catch (cpErr) {
      return false;
    }
    return false;
  }

  /** Share attached media file + message text using OS Web Share sheet when supported. */
  async function shareFuMediaWithSystemSheet(media, finalMsg) {
    if (!media || media.sourceType === 'none' || !navigator.share || !navigator.canShare) return 'unsupported';
    try {
      const shareFile = await buildFuShareFile(media);
      if (!shareFile || !navigator.canShare({ files: [shareFile] })) return 'unsupported';
      if (finalMsg && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(finalMsg).catch(() => {});
      }
      await navigator.share({ text: finalMsg, files: [shareFile] });
      return 'shared';
    } catch (shErr) {
      if (shErr && shErr.name === 'AbortError') return 'aborted';
      return 'failed';
    }
  }

  async function sendFollowupWhatsappWithMedia(mk) {
    const groups = getMemberActivityGroups();
    const g = groups.find(x => x.memberKey === mk);
    const digits = String((g && g.mobile) || mk || '').replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      showToast('⚠️ इस मेंबर का मान्य 10 अंकों का मोबाइल नंबर उपलब्ध नहीं है!');
      return;
    }
    const rawMsg = ($('fuWaMsgInput')?.value || '').trim();
    const media = getActiveFuSelectedMedia();
    let finalMsg = rawMsg;
    if (media.fileUrl && !finalMsg.includes(media.fileUrl)) {
      finalMsg = (finalMsg ? finalMsg + '\n\n' : '') + media.fileUrl;
    }

    const isMobileUa = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const waUrl = `https://wa.me/91${digits}` + (finalMsg ? `?text=${encodeURIComponent(finalMsg)}` : '');

    // Mobile Web Share: allows sending Image/PDF/MP4 + Text together directly on supported mobile browsers
    if (isMobileUa && media.sourceType !== 'none' && !media.fileUrl) {
      const shareRes = await shareFuMediaWithSystemSheet(media, finalMsg);
      if (shareRes === 'shared') {
        recordFollowupWhatsappLog(g, finalMsg, media);
        if (currentView === 'r-followup') renderFollowupReportView();
        showToast('✔ WhatsApp शेयर खुला (यदि टेक्स्ट न दिखे तो Paste करें)!');
        return;
      }
      if (shareRes === 'aborted') return;
    }

    // Desktop / Clipboard workflow: copy Image BEFORE window.open so document remains focused
    const copiedImg = await copyFuMediaImageToClipboard(media);

    window.open(waUrl, '_blank', 'noopener');
    recordFollowupWhatsappLog(g, finalMsg, media);
    if (currentView === 'r-followup') renderFollowupReportView();
    if (copiedImg) {
      showToast('✔ WhatsApp टेक्स्ट के साथ खुली & इमेज कॉपी हो गई — चैट में Ctrl + V दबाएं!', 5800);
    } else if (media.sourceType !== 'none' && !media.fileUrl) {
      showToast('⚠️ WhatsApp टेक्स्ट के साथ खुली! लोकल PDF/MP4 को चैट में Attach करें (या "📤 शेयर" / URL लिंक उपयोग करें)।', 5800);
    } else {
      showToast('✔ WhatsApp चैट खुल गई!');
    }
  }

  /** Pick first non-empty field value from an Excel row using normalized header matching. */
  function pickExcelRowField(rec, candidates) {
    if (!rec || typeof rec !== 'object') return '';
    const normMap = {};
    Object.keys(rec).forEach(k => {
      const nk = String(k || '').trim().toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, '');
      if (nk && !(nk in normMap)) normMap[nk] = rec[k];
    });
    for (let i = 0; i < candidates.length; i++) {
      const ck = String(candidates[i]).trim().toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, '');
      if (ck in normMap) {
        const val = String(normMap[ck] ?? '').trim();
        if (val) return val;
      }
    }
    return '';
  }

  /** Convert an Excel/CSV row into a normalized Party Master record; returns null if invalid. */
  function mapExcelRowToMemberRecord(rec, idx, defaultMeta) {
    const rawMob = pickExcelRowField(rec, ['Mobile', 'MobileNo', 'MobileNumber', 'Phone', 'PhoneNo', 'PhoneNumber', 'WhatsApp', 'WhatsAppNumber', 'Contact', 'ContactNo', 'मोबाइल', 'मोबाइलनंबर', 'फोन']);
    const mob = String(rawMob).replace(/\D/g, '').slice(-10);
    const studio = pickExcelRowField(rec, ['Studio', 'StudioName', 'Firm', 'FirmName', 'ShopName', 'BusinessName', 'Company', 'फर्म', 'स्टूडियो']);
    const name = pickExcelRowField(rec, ['Name', 'FullName', 'PartyName', 'ClientName', 'MemberName', 'नाम', 'पूरानाम', 'पार्टीनाम']) || studio;
    if (mob.length !== 10 || !name) return null;

    const rawCity = pickExcelRowField(rec, ['City', 'ClientCity', 'Town', 'District', 'शहर']);
    const rawAddress = pickExcelRowField(rec, ['Address', 'FullAddress', 'Location', 'पता']);
    const rawState = pickExcelRowField(rec, ['State', 'राज्य']);
    const rawEmail = pickExcelRowField(rec, ['Email', 'EmailID', 'Mail', 'ईमेल']);
    const rawPin = pickExcelRowField(rec, ['PIN', 'PinCode', 'Password', 'पिन']).replace(/\D/g, '');
    const rawBiz = pickExcelRowField(rec, ['BusinessType', 'Business', 'Profession', 'Category', 'Work', 'व्यवसाय']);
    const rawDealerId = pickExcelRowField(rec, ['DealerID', 'Dealer', 'डीलर']);
    const rawSource = pickExcelRowField(rec, ['DataSource', 'Source', 'सोर्स', 'डेटासोर्स']);
    const rawSourceDetail = pickExcelRowField(rec, ['SourceDetail', 'SourceName', 'GroupName', 'Sangh', 'Association', 'सोर्सनाम', 'ग्रुप']);
    const rawRegular = pickExcelRowField(rec, ['RegularClient', 'IsRegularClient', 'Regular', 'रेगुलर']);
    const rawCustCat = pickExcelRowField(rec, ['CustomerCategory', 'CustomerType', 'Category', 'श्रेणी']);
    const rawStatus = pickExcelRowField(rec, ['Status', 'स्थिति']);
    const rawJoined = pickExcelRowField(rec, ['JoinedDate', 'RegisteredDate', 'Date', 'Timestamp', 'दिनांक']);
    const rawNote = pickExcelRowField(rec, ['Note', 'Remark', 'Remarks', 'नोट']);
    const rawId = pickExcelRowField(rec, ['ID', 'MemberID', 'PartyID']);
    const rawUserId = pickExcelRowField(rec, ['UserID', 'Username']);

    const cleanPin = /^\d{4}$/.test(rawPin) ? rawPin : '';
    const bizList = rawBiz ? rawBiz.split(/[,;|/]+/).map(s => s.trim()).filter(Boolean) : [];
    const stNorm = formatPartyStateShort(rawState
      ? rawState.toUpperCase()
      : extractStateFromRecord({ address: rawAddress, clientCity: rawCity, city: rawCity }, null));
    const meta = defaultMeta || {};
    const finalSource = normalizePartyDataSource(rawSource || meta.dataSource || '');
    const finalSourceDetail = rawSourceDetail || String(meta.sourceDetail || '').trim();

    return {
      id: rawId || ('MBR-' + mob),
      name,
      mobile: mob,
      userId: rawUserId || mob,
      pin: cleanPin,
      studio,
      address: rawAddress || rawCity,
      clientCity: rawCity,
      state: stNorm,
      email: rawEmail,
      businessType: bizList.join(', '),
      businessTypes: bizList,
      businessOther: '',
      dealerId: rawDealerId,
      dataSource: finalSource,
      sourceDetail: finalSourceDetail,
      customerCategory: normalizeCustomerCategory(rawCustCat, /^(yes|true|1|regular|हाँ)$/i.test(rawRegular)),
      isRegularClient: normalizeCustomerCategory(rawCustCat, /^(yes|true|1|regular|हाँ)$/i.test(rawRegular)) === 'regular',
      status: /^inactive|बंद$/i.test(rawStatus) ? 'Inactive' : 'Active',
      joinedDate: normalizeExcelDate(rawJoined) || getTodayIsoLocal(),
      note: rawNote,
      createdAt: new Date().toISOString(),
      _seqIdx: idx
    };
  }

  /** Download a ready-to-fill Party Master Excel template. */
  function downloadPartyMasterSampleXlsx() {
    const blob = MiniXLSX.buildXlsxBlob([
      {
        name: 'Party_Master',
        headers: ['Name', 'Mobile', 'Studio', 'Address', 'City', 'State', 'Email', 'PIN', 'BusinessType', 'DataSource', 'SourceDetail', 'Status', 'Note'],
        rows: [
          ['राहुल शर्मा', '9876543210', 'श्री गणेश डिजिटल स्टूडियो', 'सदर बाजार', 'बिलासपुर', 'CG', 'rahul@example.com', '1234', 'Studio', '', '', 'Active', 'सैंपल पार्टी एंट्री']
        ]
      }
    ]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Party_Master_Sample.xlsx';
    a.click();
    showToast('✔ सैंपल Excel टेम्पलेट डाउनलोड हो गया।');
  }

  /** Import Party Master rows from a selected .xlsx or .csv file into db.members with Data Source tag. */
  async function handlePartyMasterExcelImport(file, importMeta) {
    if (!file) return;
    const fname = String(file.name || '').toLowerCase();
    if (!fname.endsWith('.xlsx') && !fname.endsWith('.csv')) {
      showToast('कृपया वैध .xlsx या .csv फ़ाइल चुनें (.xls फ़ाइल को Excel में Save As → .xlsx करें)।', 5000);
      return;
    }

    let sheetsMap;
    try {
      sheetsMap = fname.endsWith('.csv')
        ? MiniXLSX.parseCsvText(await file.text())
        : await MiniXLSX.parseXlsxBuffer(await file.arrayBuffer());
    } catch (err) {
      showToast('Excel फ़ाइल पढ़ने में त्रुटि: ' + ((err && err.message) || 'फ़ाइल अमान्य है'), 4500);
      return;
    }

    const srcMeta = Object.assign({ dataSource: '', sourceDetail: '' }, importMeta || {});
    srcMeta.dataSource = normalizePartyDataSource(srcMeta.dataSource);

    let totalRows = 0;
    const dedupByMob = {};
    Object.values(sheetsMap || {}).forEach(sheet => {
      const recs = (sheet && Array.isArray(sheet.records)) ? sheet.records : [];
      totalRows += recs.length;
      recs.forEach((rec, idx) => {
        const mapped = mapExcelRowToMemberRecord(rec, idx, srcMeta);
        if (mapped) dedupByMob[mapped.mobile] = mapped;
      });
    });

    const validList = Object.values(dedupByMob);
    if (!validList.length) {
      showToast(`"${file.name}" में कोई वैध पार्टी नहीं मिली (Name और 10 अंकों का Mobile अनिवार्य है)।`, 5000);
      return;
    }

    if (!Array.isArray(db.members)) db.members = [];
    deduplicateMembersList(db);
    const existingByMob = {};
    db.members.forEach(m => {
      const mob = String(m.mobile || '').replace(/\D/g, '').slice(-10);
      if (mob) existingByMob[mob] = m;
    });

    let addCnt = 0;
    let updCnt = 0;
    validList.forEach(item => {
      if (existingByMob[item.mobile]) updCnt++;
      else addCnt++;
    });
    const skippedCnt = Math.max(0, totalRows - validList.length);
    const srcShow = (srcMeta.dataSource ? getPartySourceMeta(srcMeta.dataSource).label : '-') + (srcMeta.sourceDetail ? ` (${srcMeta.sourceDetail})` : '');

    askConfirm(
      `पार्टी मास्टर Excel इम्पोर्ट कन्फर्मेशन:\n• फ़ाइल: ${file.name}\n• डेटा सोर्स: ${srcShow}\n• कुल पंक्तियाँ पढ़ीं: ${totalRows}\n• नई पार्टी जुड़ेंगी: ${addCnt}\n• मौजूदा पार्टी अपडेट होंगी: ${updCnt}${skippedCnt ? `\n• छोड़ी गईं / डुप्लीकेट / अधूरी: ${skippedCnt}` : ''}`,
      () => {
        const nowIso = new Date().toISOString();
        validList.forEach(item => {
          const prev = existingByMob[item.mobile];
          if (prev) {
            prev.name = item.name || prev.name;
            if (item.studio) prev.studio = item.studio;
            if (item.address) prev.address = item.address;
            if (item.clientCity) prev.clientCity = item.clientCity;
            if (item.state) prev.state = item.state;
            if (item.email) prev.email = item.email;
            if (item.pin) prev.pin = item.pin;
            if (item.businessType) {
              prev.businessType = item.businessType;
              prev.businessTypes = item.businessTypes;
            }
            if (item.dealerId) prev.dealerId = item.dealerId;
            if (item.dataSource) {
              prev.dataSource = registerPartySourceMaster(item.dataSource);
            }
            if (item.sourceDetail) prev.sourceDetail = item.sourceDetail;
            if (item.note) prev.note = item.note;
            prev.status = item.status || prev.status || 'Active';
            prev.updatedAt = nowIso;
          } else {
            registerPartySourceMaster(item.dataSource);
            const newId = db.members.some(x => x.id === item.id) ? nextId('MBR', db.members) : item.id;
            const created = Object.assign({}, item, {
              id: newId,
              pin: item.pin || gen4DigitPin(),
              updatedAt: nowIso
            });
            delete created._seqIdx;
            db.members.push(created);
            existingByMob[item.mobile] = created;
          }
        });
        deduplicateMembersList(db);
        saveDB();
        renderAdminMembersView();
        flashScreen('save');
        const stEl = $('partyExcelImportStatus');
        const summaryMsg = `✔ Excel इम्पोर्ट पूर्ण (${file.name} · ${srcShow}): ${addCnt} नई पार्टी जुड़ीं, ${updCnt} अपडेट हुईं।`;
        if (stEl) {
          stEl.textContent = summaryMsg;
          stEl.classList.remove('hidden');
        }
        showToast(summaryMsg, 4500);
      }
    );
  }

  function syncPermPanelFilter() {
    const q = ($('permQuickSearchInput')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#rolePermissionsMatrixWrap [data-perm-group]').forEach(btn => {
      const gid = btn.getAttribute('data-perm-group');
      btn.classList.toggle('active', !q && gid === activePermGroupId);
    });
    document.querySelectorAll('#rolePermissionsMatrixWrap [data-perm-panel]').forEach(panel => {
      const gid = panel.getAttribute('data-perm-panel');
      let anyRowVisible = false;
      panel.querySelectorAll('tbody tr[data-perm-row-text]').forEach(tr => {
        const hay = (tr.getAttribute('data-perm-row-text') || '').toLowerCase();
        const showRow = q ? hay.includes(q) : true;
        tr.classList.toggle('hidden', !showRow);
        if (showRow) anyRowVisible = true;
      });
      const showPanel = q ? anyRowVisible : (activePermGroupId === 'all' || gid === activePermGroupId);
      panel.classList.toggle('hidden', !showPanel);
    });
    const emptyEl = $('permSearchEmptyMsg');
    if (emptyEl) {
      const anyVisiblePanel = !!document.querySelector('#rolePermissionsMatrixWrap [data-perm-panel]:not(.hidden)');
      emptyEl.classList.toggle('hidden', anyVisiblePanel);
    }
  }

  function syncUserMgmtTabsUI() {
    const canPerms = hasPermission('view_m_permissions');
    const canUsers = hasPermission('view_m_admin');
    if (activeUserMgmtTab === 'users' && !canUsers && canPerms) activeUserMgmtTab = 'permissions';
    if (activeUserMgmtTab === 'permissions' && !canPerms && canUsers) activeUserMgmtTab = 'users';
    document.querySelectorAll('#userMgmtTabs [data-umtab]').forEach(btn => {
      const t = btn.getAttribute('data-umtab');
      btn.classList.toggle('hidden', (t === 'permissions' && !canPerms) || (t === 'users' && !canUsers));
      btn.classList.toggle('active', t === activeUserMgmtTab);
    });
    $('umPermissionsPanel')?.classList.toggle('hidden', activeUserMgmtTab !== 'permissions' || !canPerms);
    $('umUsersPanel')?.classList.toggle('hidden', activeUserMgmtTab !== 'users' || !canUsers);
  }

  function syncPermCloudStatusBanner() {
    const el = $('permCloudSyncBanner');
    if (!el) return;
    el.classList.remove('hidden', 'is-synced', 'is-local-only', 'is-error');
    const hasPending = hasLocalPendingRoleOrPermSync();
    if (!_cloudFs) {
      el.classList.add('is-local-only');
      el.innerHTML = '💾 लोकल/ऑफ़लाइन मोड — परमिशन इस ब्राउज़र में सेव हो रही हैं।';
      return;
    }
    const fbUser = _cloudAuth && _cloudAuth.currentUser;
    if (fbUser) {
      el.classList.add(hasPending && _cloudLastColError ? 'is-error' : 'is-synced');
      el.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span>✅ <strong>क्लाउड लाइव सिंक सक्रिय (${esc(fbUser.email || 'Admin')})</strong> — यहाँ बदली गई परमिशन पब्लिक मोड व सभी डिवाइस पर तुरंत सेव होंगी।${hasPending ? ' <em style="color:#b45309;">(⏳ क्लाउड पर भेजा जा रहा है...)</em>' : ''}</span>
          <button type="button" id="permSyncNowBtn" class="btn btn-sm btn-outline-blue">☁️ अभी Cloud सिंक जांचें</button>
        </div>
        ${_cloudLastColError && hasPending ? `<div style="margin-top:4px;color:#b91c1c;">⚠️ पिछली क्लाउड त्रुटि: ${esc(_cloudLastColError)}</div>` : ''}
      `;
      return;
    }
    el.classList.add('is-local-only');
    el.innerHTML = `
      <div>⚠️ <strong>महत्वपूर्ण चेतावनी — Firebase क्लाउड लॉगिन सक्रिय नहीं है!</strong> बिना Firebase लॉगिन के परमिशन बदलाव <em>केवल इसी ब्राउज़र</em> में रहेंगे और पब्लिक मोड / अन्य डिवाइस पर वापस पुराने दिखेंगे।${hasPending ? ' <strong style="color:#b91c1c;">(आपके पास कुछ लोकल बदलाव सिंक होने बाकी हैं!)</strong>' : ''}</div>
      <div class="perm-fb-quick-row">
        <input id="permFbEmail" type="email" placeholder="Firebase Admin ईमेल" value="${esc($('fbAdminEmailInput')?.value || '')}" />
        <input id="permFbPass" type="password" placeholder="Firebase Admin पासवर्ड" />
        <button id="permFbLoginBtn" type="button" class="btn btn-primary btn-sm">🔐 Firebase से जोड़ें व Cloud में सेव करें</button>
      </div>
    `;
  }

  function renderPermissionsMatrix() {
    syncPermCloudStatusBanner();
    const wrap = $('rolePermissionsMatrixWrap');
    if (!wrap) return;
    const roleDefs = getRolesList();
    const rowsByGroup = {};
    PERM_GROUPS.forEach(g => { rowsByGroup[g.id] = []; });
    PERMISSION_ROWS.forEach(r => {
      const gid = r.group && rowsByGroup[r.group] ? r.group : 'dashboard';
      rowsByGroup[gid].push(r);
    });

    const sideHtml = `
      <aside class="perm-side-nav" aria-label="परमिशन साइड पैनल">
        <div class="perm-side-title">मेनू के अनुसार क्रम (Serial)</div>
        ${PERM_GROUPS.map((g, idx) => `
          <button type="button" class="perm-side-btn${activePermGroupId === g.id ? ' active' : ''}" data-perm-group="${esc(g.id)}">
            <span class="perm-side-lbl">${idx + 1}. ${g.icon} ${esc(g.label)}</span>
            <span class="perm-side-count">${rowsByGroup[g.id].length}</span>
          </button>
        `).join('')}
        <button type="button" class="perm-side-btn is-all-btn${activePermGroupId === 'all' ? ' active' : ''}" data-perm-group="all">
          <span class="perm-side-lbl">📋 सभी एक साथ (All)</span>
          <span class="perm-side-count">${PERMISSION_ROWS.length}</span>
        </button>
      </aside>
    `;

    const roleHeadersHtml = roleDefs.map(rDef => `<th>${esc(rDef.label)}${rDef.lockedAllTrue ? ' 🔒' : ''}</th>`).join('');

    const panelsHtml = PERM_GROUPS.map((g, idx) => {
      const list = rowsByGroup[g.id];
      return `
        <div class="perm-cat-panel" data-perm-panel="${esc(g.id)}">
          <div class="perm-cat-head">
            <span>${idx + 1}. ${g.icon} <strong>${esc(g.label)}</strong></span>
            <span class="muted-note">${list.length} अनुमतियाँ</span>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>फीचर / मेनू / अनुमति</th>
                  ${roleHeadersHtml}
                </tr>
              </thead>
              <tbody>
                ${list.map(row => `
                  <tr data-perm-row-text="${esc(row.label + ' ' + row.key + ' ' + g.label)}">
                    <td><strong>${esc(row.label)}</strong></td>
                    ${roleDefs
          .map(rDef => {
            const isModeLockedAdmin = !!(row.isModeFlag && (rDef.lockedAllTrue || rDef.loginScope === 'admin'));
            const isSuperTrueLock = !!(!row.isModeFlag && rDef.lockedAllTrue);
            const checked = isModeLockedAdmin ? false : (isSuperTrueLock ? true : !!(db.rolePermissions[rDef.key] && db.rolePermissions[rDef.key][row.key]));
            const lockTitle = isModeLockedAdmin
              ? 'एडमिन व सुपर एडमिन पर डायरेक्ट रजिस्ट्रेशन लॉक लागू नहीं होता'
              : (isSuperTrueLock ? 'सुपर एडमिन में सभी परमिशन हमेशा चालू (लॉक) रहती हैं' : '');
            return `<td style="text-align:center;"><input type="checkbox" class="perm-check" data-perm-role="${esc(rDef.key)}" data-perm-key="${esc(row.key)}" ${checked ? 'checked' : ''} ${(isSuperTrueLock || isModeLockedAdmin) ? `disabled title="${lockTitle}"` : ''} /></td>`;
          })
          .join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }).join('');

    wrap.innerHTML = `
      <div class="perm-split-shell">
        ${sideHtml}
        <div class="perm-detail-pane">
          <div class="perm-search-bar">
            <input id="permQuickSearchInput" type="search" class="compact-input" placeholder="🔍 कोई भी परमिशन खोजें (जैसे: MRP, रजिस्ट्रेशन, फॉलोअप, पासवर्ड)..." />
          </div>
          ${panelsHtml}
          <p id="permSearchEmptyMsg" class="muted-note hidden" style="padding:14px;">खोज के अनुसार कोई परमिशन नहीं मिली।</p>
        </div>
      </div>
    `;
    syncPermPanelFilter();
  }

  /* ==========================================================================
     REPORTS (REGISTRATION & SALES, FOLLOW-UP, STAFF, FINANCIAL, LEDGER, CREDENTIALS)
     ========================================================================== */
  const CG_CITY_RE = /\b(bilaspur|bilaaspur|raipur|korba|champa|janjgir|mungeli|kawardha|kabirdham|durg|bhilai|raigarh|rajnandgaon|dhamtari|mahasamund|ambikapur|jagdalpur|sakti|sarangarh|takhatpur|bhatapara|baloda|dongargarh|bemetara|narayanpur|kanker|kondagaon|baikunthpur|koriya|surajpur|balrampur|jashpur|gariaband|sukma|bijapur|dantewada|kota|lormi|pandariya|pendra|gaurela|akaltara|kharsia|pathalgaon|bagicha|tilda|kurud|simga|katghora|dipka|gevra|pali|chirmiri|manendragarh|khairagarh|kumhari|charoda|patthalgaon|masturi|ratanpur|seepat|balco)\b/i;

  function extractStateFromRecord(r, ws) {
    if (r && r.state && String(r.state).trim()) {
      return String(r.state).trim().toUpperCase();
    }
    const combined = [
      (r && r.address) || '',
      (r && r.clientCity) || '',
      (r && r.city) || '',
      (ws && ws.city) || ''
    ].join(' ');
    if (/\b(c\.?\s*g\.?|chhattisgarh|chhatisgarh)\b/i.test(combined) || CG_CITY_RE.test(combined)) {
      return 'CHHATTISGARH';
    }
    if (/\b(m\.?\s*h\.?|maharashtra|maharathra|nagpur|pune|mumbai|nashik|amravati|gondia|wardha|chandrapur|akola|yavatmal)\b/i.test(combined)) {
      return 'MAHARASHTRA';
    }
    if (/\b(m\.?\s*p\.?|madhya\s*pradesh|indore|bhopal|jabalpur|gwalior|rewa|satna|katni|shahdol|anuppur|balaghat|seoni|chhindwara|ujjain|sagar)\b/i.test(combined)) {
      return 'MADHYA PRADESH';
    }
    if (/\b(o\.?\s*d\.?|odisha|orissa|jharsuguda|sambalpur|rourkela|bhubaneswar|cuttack|bargarh|balangir|koraput|puri)\b/i.test(combined)) {
      return 'ODISHA';
    }
    if (/\b(j\.?\s*h\.?|jharkhand|ranchi|jamshedpur|dhanbad|bokaro|gumla|simdega)\b/i.test(combined)) {
      return 'JHARKHAND';
    }
    if (/\b(u\.?\s*p\.?|uttar\s*pradesh|lucknow|varanasi|kanpur|prayagraj|gorakhpur|agra|noida|jhansi)\b/i.test(combined)) {
      return 'UTTAR PRADESH';
    }
    if (/\b(b\.?\s*r\.?|bihar|patna|gaya|bhagalpur|muzaffarpur)\b/i.test(combined)) {
      return 'BIHAR';
    }
    const paren = combined.match(/\(([^()]{2,24})\)/);
    if (paren && paren[1]) {
      const inner = paren[1].trim().toUpperCase();
      if (inner === 'C.G.' || inner === 'CG') return 'CHHATTISGARH';
      if (inner === 'M.H.' || inner === 'MH') return 'MAHARASHTRA';
      if (inner === 'M.P.' || inner === 'MP') return 'MADHYA PRADESH';
      if (!/ONLINE|ALL INDIA|OFFLINE|STUDIO|DIRECT/.test(inner)) return inner;
    }
    return 'CHHATTISGARH';
  }

  function normalizeReportCityLabel(r) {
    const raw = String((r && (r.clientCity || r.city)) || '').trim();
    if (!raw) return '';
    return raw.replace(/\s*\([^)]*\)\s*/g, '').trim().toUpperCase();
  }

  function isInstallmentSaleRecord(r) {
    if (!r || !r.purchased) return false;
    const sched = Array.isArray(r.installmentSchedule) ? r.installmentSchedule : [];
    return sched.length > 0 || (Number(r.balanceAmount) || 0) > 0;
  }

  function isDirectRegistrationRecord(r) {
    return !r || !r.workshopId || String(r.workshopId).toLowerCase() === 'direct' || r.mode === 'Direct';
  }

  function getMemberKeyForReg(r) {
    const mob = String((r && r.mobile) || '').replace(/\D/g, '').slice(-10);
    return mob.length === 10 ? mob : ('ID:' + String((r && r.id) || ''));
  }

  function getWorkshopReportScopedRows() {
    const q = ($('repSearchInput')?.value || '').trim().toLowerCase();
    const wsFilter = $('repWorkshopFilter')?.value || 'all';
    const cityFilter = $('repCityFilter')?.value || 'all';
    const stateFilter = $('repStateFilter')?.value || 'all';
    const modeFilter = $('repModeFilter')?.value || 'all';
    const visitFilter = $('repVisitFilter')?.value || 'all';
    const visitStats = visitFilter !== 'all' ? getMemberVisitStatsMap() : null;

    return (db.registrations || []).filter(r => {
      const ws = getWorkshopById(r.workshopId);
      if (isDealerPartnerSession() && r.dealerId !== session.id) return false;
      if (wsFilter === 'direct') {
        if (!isDirectRegistrationRecord(r)) return false;
      } else if (wsFilter !== 'all' && r.workshopId !== wsFilter) {
        return false;
      }
      if (cityFilter !== 'all' && normalizeReportCityLabel(r) !== cityFilter) return false;
      if (stateFilter !== 'all' && extractStateFromRecord(r, ws) !== stateFilter) return false;
      if (modeFilter !== 'all') {
        const rCat = getWorkshopCategory(ws || r);
        if (!rCat || rCat.id !== modeFilter) return false;
      }
      if (visitFilter !== 'all' && visitStats) {
        const mk = getMemberKeyForReg(r);
        const vCnt = visitStats.countByKey[mk] || 1;
        if (visitFilter === 'repeat' && vCnt <= 1) return false;
        if (visitFilter === 'first_visit' && vCnt !== 1) return false;
        if (visitFilter === 'rescheduled' && !(r.status === 'Rescheduled' || !!r.rescheduledFrom)) return false;
      }
      if (q) {
        const stName = extractStateFromRecord(r, ws).toLowerCase();
        const hay = [
          r.name, r.mobile, r.id, r.workshopId, r.studio,
          r.city, r.clientCity, r.address, r.businessType, stName,
          ws ? ws.title : '', ws ? ws.venue : ''
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  /** Build mobile-keyed lookup map of db.members for quick Data Source & Regular Client checks. */
  function getMembersByMobMap() {
    const map = {};
    (db.members || []).forEach(m => {
      const k = String(m.mobile || '').replace(/\D/g, '').slice(-10) || ('ID:' + String(m.id || ''));
      if (k) map[k] = m;
    });
    return map;
  }

  /** True if this followup log represents an outbound WhatsApp message. */
  function isWhatsappFollowupLog(log) {
    if (!log) return false;
    return /whatsapp/i.test(String(log.type || '')) || /^whatsapp\s*sent/i.test(String(log.outcome || ''));
  }

  /** Record a WhatsApp message dispatch into db.followups and persist cleanly. */
  function recordFollowupWhatsappLog(g, messageText, media) {
    if (!g || !g.memberKey) return;
    if (!Array.isArray(db.followups)) db.followups = [];
    const now = new Date();
    const nowDate = getTodayIsoLocal();
    const nowTime = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const mediaLabel = (media && media.sourceType !== 'none')
      ? ` [+${media.code ? media.code + ': ' : ''}${media.title || media.name || 'फ़ाइल'}]`
      : '';
    const summarySrc = String(messageText || '').replace(/\s+/g, ' ').trim();
    const noteSummary = (summarySrc ? summarySrc.slice(0, 95) + (summarySrc.length > 95 ? '…' : '') : 'WhatsApp संदेश भेजा गया') + mediaLabel;
    db.followups.push({
      id: makeUniqueFollowupId(),
      memberKey: g.memberKey,
      mobile: g.mobile || '',
      memberName: g.name || '',
      date: nowDate,
      time: nowTime,
      type: 'WhatsApp',
      outcome: 'WhatsApp Sent',
      nextDate: '',
      note: noteSummary,
      fullTranscript: String(messageText || '') + mediaLabel,
      createdBy: (session && (session.name || session.userId)) || 'Admin',
      createdAt: now.toISOString()
    });
    saveDB();
  }

  /** Shared P/A attendance control buttons with check-in time & First-5 Early Attendance rank. */
  function buildRegAttendanceCellHtml(r, attRankMeta) {
    if (!r || !r.id) return '<span class="muted-note">-</span>';
    const attInfo = r.checkinAt ? getAttTimestampInfo(r) : null;
    const hasAttTime = !!(attInfo && attInfo.hasTime);
    const attMeta = r.status === 'Attended'
      ? (attRankMeta || getWorkshopAttRankMap(db.registrations)[r.id] || null)
      : null;
    const earlyTag = attMeta
      ? (attMeta.isEarlyEligible
        ? `<span class="ws-att-early-pill" title="⚡ प्रथम ${attMeta.earlyLimit} अर्ली अटेंडेंस पात्र (क्रम #${attMeta.rank}/${attMeta.total})">⚡#${attMeta.rank}</span>`
        : `<span class="ws-att-seq-num" title="उपस्थिति क्रम #${attMeta.rank}/${attMeta.total}">#${attMeta.rank}</span>`)
      : '';
    const timeTitle = hasAttTime
      ? ` · समय: ${attInfo.fullDate} ${attInfo.time12}${r.attendanceMethod ? ' (' + r.attendanceMethod + ')' : ''}`
      : '';
    const earlyTitle = attMeta ? ` · उपस्थिति क्रम #${attMeta.rank}/${attMeta.total}${attMeta.isEarlyEligible ? ` (⚡ प्रथम ${attMeta.earlyLimit} अर्ली अटेंडेंस)` : ''}` : '';
    if (r.status === 'Attended') {
      return `<div class="ws-att-cell-wrap">
        <div class="ws-att-top-row">
          <button type="button" class="ws-att-btn-single is-p" style="padding:1px 6px;font-size:11px;" data-mark-att="${esc(r.id)}:Registered" title="उपस्थित (P)${esc(timeTitle + earlyTitle)} — बदलने के लिए क्लिक करें">P</button>
          ${earlyTag}
        </div>
        ${hasAttTime ? `<div class="ws-att-time-sub" title="उपस्थिति समय: ${esc(attInfo.fullDate)} · ${esc(attInfo.time12)}${esc(earlyTitle)}">${esc(attInfo.timeShort12)}${attMeta && attMeta.isEarlyEligible ? ' · अर्ली' : ''}</div>` : ''}
      </div>`;
    }
    if (r.status === 'Absent') {
      return `<div class="ws-att-cell-wrap">
        <button type="button" class="ws-att-btn-single is-a" style="padding:1px 7px;font-size:11px;" data-mark-att="${esc(r.id)}:Registered" title="अनुपस्थित (A)${esc(timeTitle)} — बदलने के लिए क्लिक करें">A</button>
        ${hasAttTime ? `<div class="ws-att-time-sub is-absent" title="समय: ${esc(attInfo.fullDate)} · ${esc(attInfo.time12)}">${esc(attInfo.timeShort12)}</div>` : ''}
      </div>`;
    }
    return `<div class="ws-att-pair" style="gap:2px;">
        <button type="button" class="ws-att-pick-btn is-p" style="padding:1px 5px;font-size:10.5px;" data-mark-att="${esc(r.id)}:Attended" title="उपस्थित (P) चिह्नित करें">P</button>
        <button type="button" class="ws-att-pick-btn is-a" style="padding:1px 5px;font-size:10.5px;" data-mark-att="${esc(r.id)}:Absent" title="अनुपस्थित (A) चिह्नित करें">A</button>
      </div>`;
  }

  /** Shared AI POWER Purchase toggle button for a registration record. */
  function buildAiPurchaseToggleBtnHtml(reg, purchasedFlag, customLabel) {
    if (!reg || !reg.id) return '<span class="muted-note">-</span>';
    const isOn = !!(purchasedFlag !== undefined ? purchasedFlag : reg.purchased);
    const lbl = customLabel || (isOn ? '✔' : 'Mark');
    return `<button type="button" class="${isOn ? 'ws-grid-tick-btn' : 'ws-grid-mark-btn'}" data-toggle-ai-purchase="${esc(reg.id)}" title="${isOn ? 'AI POWER Purchased सक्रिय (हटाने हेतु क्लिक करें)' : 'AI POWER Purchase चिह्नित करें'}">${esc(lbl)}</button>`;
  }

  /** Shared Ansh Lab Regular Client toggle button by normalized member key. */
  function buildRegularClientToggleBtnHtml(mk, isRegFlag, customLabel) {
    if (!mk) return '<span class="muted-note">-</span>';
    const isOn = !!isRegFlag;
    const lbl = customLabel || (isOn ? '✔' : 'Mark');
    return `<button type="button" class="${isOn ? 'ws-grid-tick-btn' : 'ws-grid-mark-btn'}" data-fu-toggle-regular="${esc(mk)}" title="${isOn ? 'अंश लैब रेगुलर क्लाइंट सक्रिय (हटाने हेतु क्लिक करें)' : 'अंश लैब रेगुलर क्लाइंट चिह्नित करें'}">${esc(lbl)}</button>`;
  }

  /** True if this registration or its linked Party Master record is marked as Regular Client. */
  function isRegularClientRecord(r, membersByKey) {
    if (!r) return false;
    const mk = getMemberKeyForReg(r);
    const m = membersByKey ? membersByKey[mk] : null;
    return getMemberCustomerCategory(m, [r]) === 'regular';
  }

  /** Slice report rows for the chosen page size ('10', '20', '25', '50', 'all') and page. */
  function paginateReportRows(items, limitRaw, reqPage) {
    const total = items.length;
    const isAll = String(limitRaw) === 'all';
    const perPage = isAll ? Math.max(1, total) : Math.max(1, Number(limitRaw) || 10);
    const totalPages = isAll || total === 0 ? 1 : Math.ceil(total / perPage);
    const page = Math.min(Math.max(1, Number(reqPage) || 1), totalPages);
    const startIdx = isAll ? 0 : (page - 1) * perPage;
    const endIdx = isAll ? total : Math.min(total, startIdx + perPage);
    return {
      page,
      totalPages,
      perPage,
      startIdx,
      total,
      shown: items.slice(startIdx, endIdx)
    };
  }

  /** Render compact clickable page buttons (at least 4 visible + ellipsis + last page). */
  function renderListPagerBar(containerEl, pagerKey, pager) {
    if (!containerEl) return;
    const { page, totalPages, total } = pager;
    if (!total) {
      containerEl.innerHTML = '';
      return;
    }
    let tokens = [];
    if (totalPages <= 6) {
      for (let i = 1; i <= totalPages; i++) tokens.push(i);
    } else if (page <= 3) {
      tokens = [1, 2, 3, 4, '...', totalPages];
    } else if (page === 4) {
      tokens = [1, 2, 3, 4, 5, '...', totalPages];
    } else if (page >= totalPages - 2) {
      tokens = [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    } else if (page === totalPages - 3) {
      tokens = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    } else {
      tokens = [1, '...', page - 1, page, page + 1, '...', totalPages];
    }
    const btnsHtml = tokens.map(t => (t === '...'
      ? '<span class="list-pager-dots">…</span>'
      : `<button type="button" class="list-pager-btn${t === page ? ' active' : ''}" data-pager-key="${esc(pagerKey)}" data-pager-page="${t}" title="पेज ${t}">${t}</button>`
    )).join('');
    containerEl.innerHTML = `
      <button type="button" class="list-pager-btn" data-pager-key="${esc(pagerKey)}" data-pager-page="${Math.max(1, page - 1)}" ${page <= 1 ? 'disabled' : ''} title="पिछला पेज">◀</button>
      ${btnsHtml}
      <button type="button" class="list-pager-btn" data-pager-key="${esc(pagerKey)}" data-pager-page="${Math.min(totalPages, page + 1)}" ${page >= totalPages ? 'disabled' : ''} title="अगला पेज">▶</button>
    `;
  }

  /** Format compact range/total count label for paginated directory badges. */
  function formatPagedCountLabel(pager) {
    if (!pager.total) return '0';
    if (pager.shown.length === pager.total) return String(pager.total);
    return `${pager.startIdx + 1}–${pager.startIdx + pager.shown.length} / ${pager.total}`;
  }

  /** Format a Date into compact 12-hour clock string (with or without seconds). */
  function formatLocalTime12h(dt, omitSeconds) {
    if (!(dt instanceof Date) || isNaN(dt.getTime())) return '-';
    let h = dt.getHours();
    const m = String(dt.getMinutes()).padStart(2, '0');
    const s = String(dt.getSeconds()).padStart(2, '0');
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return omitSeconds
      ? `${String(h).padStart(2, '0')}:${m} ${ap}`
      : `${String(h).padStart(2, '0')}:${m}:${s} ${ap}`;
  }

  /** Shared parser for ISO UTC or local YYYY-MM-DD HH:MM:SS timestamps into display labels & ms. */
  function parseIsoOrLocalTimestamp(rawTs, fallbackDateStr) {
    const raw = String(rawTs || '').trim();
    const rawDate = String(fallbackDateStr || '').trim().slice(0, 10);
    let dt = null;
    let hasTime = false;

    if (raw) {
      const hasExplicitTz = /([zZ]|[+-]\d{2}:?\d{2})$/.test(raw);
      if (hasExplicitTz) {
        const parsed = new Date(raw);
        if (!isNaN(parsed.getTime())) {
          dt = parsed;
          hasTime = true;
        }
      } else {
        const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/);
        if (m) {
          hasTime = m[4] !== undefined;
          dt = new Date(
            Number(m[1]),
            Number(m[2]) - 1,
            Number(m[3]),
            hasTime ? Number(m[4]) : 23,
            hasTime ? Number(m[5]) : 59,
            hasTime ? Number(m[6] || 0) : 59
          );
        } else {
          const parsed = new Date(raw);
          if (!isNaN(parsed.getTime())) {
            dt = parsed;
            hasTime = /\d{1,2}:\d{2}/.test(raw);
          }
        }
      }
    }

    if (!dt && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
      const [y, mo, d] = rawDate.split('-').map(Number);
      dt = new Date(y, mo - 1, d, 23, 59, 59);
    }

    if (!dt || isNaN(dt.getTime())) {
      return {
        tsMs: Number.MAX_SAFE_INTEGER,
        isoDate: rawDate || '',
        shortDate: rawDate ? `${rawDate.slice(8, 10)}-${rawDate.slice(5, 7)}-${rawDate.slice(2, 4)}` : '-',
        fullDate: rawDate ? fmtDateIN(rawDate) : '-',
        time12: '-',
        timeShort12: '-',
        hasTime: false
      };
    }

    const yyyy = String(dt.getFullYear());
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const isoDate = `${yyyy}-${mm}-${dd}`;
    return {
      tsMs: dt.getTime(),
      isoDate,
      shortDate: `${dd}-${mm}-${yyyy.slice(-2)}`,
      fullDate: `${dd}-${mm}-${yyyy}`,
      time12: hasTime ? formatLocalTime12h(dt, false) : '-',
      timeShort12: hasTime ? formatLocalTime12h(dt, true) : '-',
      hasTime
    };
  }

  /** Parse registration createdAt / regDate / date into chronological timestamp & display labels. */
  function getRegTimestampInfo(r) {
    return parseIsoOrLocalTimestamp(r && r.createdAt, r && (r.regDate || r.date));
  }

  /** Parse attendance checkinAt timestamp into display labels & ms. */
  function getAttTimestampInfo(r) {
    return parseIsoOrLocalTimestamp(r && r.checkinAt, '');
  }

  /** Shared per-workshop chronological ranking helper for registration & early attendance. */
  function computePerWorkshopTimeRankMap(regs, includeFn, infoFn) {
    const src = Array.isArray(regs) ? regs : (db.registrations || []);
    const byWs = {};
    src.forEach((r, idx) => {
      if (!r || !r.id) return;
      if (typeof includeFn === 'function' && !includeFn(r)) return;
      const wsKey = String(r.workshopId || '__direct__').trim() || '__direct__';
      if (!byWs[wsKey]) byWs[wsKey] = [];
      byWs[wsKey].push({ reg: r, idx, info: infoFn(r) });
    });

    const rankMap = {};
    Object.keys(byWs).forEach(wsKey => {
      const earlyCalc = getPricingCalc(getPricingSourceForWs(wsKey === '__direct__' ? 'global' : wsKey));
      const earlyLimit = Math.max(1, Number(earlyCalc && earlyCalc.offerEarlyCount) || 5);
      const list = byWs[wsKey].slice().sort((a, b) => {
        if (a.info.tsMs !== b.info.tsMs) return a.info.tsMs - b.info.tsMs;
        const na = (String(a.reg.id || '').match(/(\d+)$/) || [])[1];
        const nb = (String(b.reg.id || '').match(/(\d+)$/) || [])[1];
        if (na && nb && Number(na) !== Number(nb)) return Number(na) - Number(nb);
        return a.idx - b.idx;
      });
      list.forEach((entry, pos) => {
        const rank = pos + 1;
        rankMap[entry.reg.id] = {
          rank,
          total: list.length,
          earlyLimit,
          isEarlyEligible: rank <= earlyLimit,
          info: entry.info
        };
      });
    });
    return rankMap;
  }

  /** Compute per-workshop chronological registration rank (#1..N) and Top-5 early discount eligibility. */
  function getWorkshopRegRankMap(regs) {
    return computePerWorkshopTimeRankMap(regs, null, getRegTimestampInfo);
  }

  /** Compute per-workshop chronological attendance check-in rank (#1..N) and First-5 Early Attendance marking. */
  function getWorkshopAttRankMap(regs) {
    return computePerWorkshopTimeRankMap(regs, r => r && r.status === 'Attended', getAttTimestampInfo);
  }

  /** Sort Total Registration rows using the selected time/default order. */
  function sortWorkshopReportRows(rows, rankMap, attRankMap) {
    const rawMode = $('wsRepSortSelect')?.value || 'time_asc';
    const mode = (wrSubTab === 'first_five_att' && rawMode === 'time_asc') ? 'att_time_asc' : rawMode;
    const list = (Array.isArray(rows) ? rows : []).slice();
    if (mode === 'default') return list;
    const rMap = rankMap || getWorkshopRegRankMap(db.registrations);
    const aMap = attRankMap || getWorkshopAttRankMap(db.registrations);
    if (mode === 'att_time_asc') {
      return list.sort((a, b) => {
        const aAtt = a.status === 'Attended' ? 0 : (a.status === 'Absent' ? 1 : 2);
        const bAtt = b.status === 'Attended' ? 0 : (b.status === 'Absent' ? 1 : 2);
        if (aAtt !== bAtt) return aAtt - bAtt;
        const aa = (aMap[a.id] && aMap[a.id].info.tsMs) || getAttTimestampInfo(a).tsMs;
        const bb = (aMap[b.id] && aMap[b.id].info.tsMs) || getAttTimestampInfo(b).tsMs;
        if (aa !== bb) return aa - bb;
        const aka = aMap[a.id] ? aMap[a.id].rank : 999999;
        const akb = aMap[b.id] ? aMap[b.id].rank : 999999;
        if (aka !== akb) return aka - akb;
        const ra = rMap[a.id];
        const rb = rMap[b.id];
        return (ra ? ra.info.tsMs : getRegTimestampInfo(a).tsMs) - (rb ? rb.info.tsMs : getRegTimestampInfo(b).tsMs);
      });
    }
    const dir = mode === 'time_desc' ? -1 : 1;
    return list.sort((a, b) => {
      const ra = rMap[a.id];
      const rb = rMap[b.id];
      const ta = ra ? ra.info.tsMs : getRegTimestampInfo(a).tsMs;
      const tb = rb ? rb.info.tsMs : getRegTimestampInfo(b).tsMs;
      if (ta !== tb) return (ta - tb) * dir;
      const ka = ra ? ra.rank : 999999;
      const kb = rb ? rb.rank : 999999;
      if (ka !== kb) return (ka - kb) * dir;
      return String(a.id || '').localeCompare(String(b.id || '')) * dir;
    });
  }

  /** Render the fixed Details & Log History strip above the Registration & Sales list. */
  function renderWorkshopReportDetailStrip(selectedReg, membersByKey, rankMap, attRankMap) {
    const strip = $('wsRepDetailStrip');
    if (!strip) return;
    if (!selectedReg) {
      strip.innerHTML = `
        <div class="ws-rep-detail-col"><div class="ws-rep-detail-head-red">Details &amp; Log History</div><div class="muted-note">-</div></div>
        <div class="ws-rep-detail-col"><div class="muted-note">DATA SOURCE : -</div></div>
        <div class="ws-rep-detail-col"><div class="ws-rep-detail-head-blue"><span>LAST 5 CALL HISTORY / FOLLOW-UP</span></div><div class="muted-note">-</div></div>
      `;
      return;
    }

    const rMap = rankMap || getWorkshopRegRankMap(db.registrations);
    const aMap = attRankMap || getWorkshopAttRankMap(db.registrations);
    const selRank = rMap[selectedReg.id] || { rank: 1, total: 1, earlyLimit: 5, isEarlyEligible: true, info: getRegTimestampInfo(selectedReg) };
    const selAttRank = selectedReg.status === 'Attended' ? (aMap[selectedReg.id] || null) : null;
    const selAttInfo = selectedReg.checkinAt ? getAttTimestampInfo(selectedReg) : null;
    const selAttRankTag = selAttRank
      ? ` · क्रम #${selAttRank.rank}/${selAttRank.total}${selAttRank.isEarlyEligible ? ` (⚡ प्रथम ${selAttRank.earlyLimit} अर्ली अटेंडेंस)` : ''}`
      : '';
    const selAttHtml = (selectedReg.status === 'Attended' || selectedReg.status === 'Absent') && ((selAttInfo && selAttInfo.hasTime) || selAttRankTag)
      ? `<div style="font-size:10.5px;font-weight:800;color:${selectedReg.status === 'Attended' ? '#15803d' : '#b91c1c'};margin-top:1px;">${selectedReg.status === 'Attended' ? '✔ उपस्थिति' : '✖ अनुपस्थित'}:${(selAttInfo && selAttInfo.hasTime) ? ` ${esc(selAttInfo.fullDate)} · ${esc(selAttInfo.time12)}` : ''}${esc(selAttRankTag)}</div>`
      : '';

    const mk = getMemberKeyForReg(selectedReg);
    const mem = membersByKey ? membersByKey[mk] : null;
    const partyCity = normalizeReportCityLabel(selectedReg) || (mem && mem.clientCity ? String(mem.clientCity).toUpperCase() : '-');
    const srcKey = (mem && mem.dataSource) || selectedReg.dataSource || 'WORKSHOP REGISTRATION';
    const srcMeta = getPartySourceMeta(srcKey);
    const srcDet = (mem && mem.sourceDetail) || selectedReg.sourceDetail || selectedReg.workshopId || 'Direct';
    const srcDisplay = (srcDet && srcDet.toLowerCase() !== srcMeta.label.toLowerCase()) ? `${srcMeta.label} (${srcDet})` : srcMeta.label;

    const allPartyRegs = (db.registrations || [])
      .filter(x => getMemberKeyForReg(x) === mk)
      .slice()
      .sort((a, b) => getRegTimestampInfo(a).tsMs - getRegTimestampInfo(b).tsMs);

    const regDatesHtml = allPartyRegs.slice(0, 3).map((x, idx) => {
      const n = idx + 1;
      const ord = n === 1 ? '1st' : (n === 2 ? '2nd' : (n === 3 ? '3rd' : `${n}th`));
      const ws = getWorkshopById(x.workshopId);
      const rk = rMap[x.id];
      const tInfo = (rk && rk.info) || getRegTimestampInfo(x);
      const timeTag = tInfo.hasTime ? ` ${tInfo.time12}` : '';
      const rankTag = rk ? ` · #${rk.rank}${rk.isEarlyEligible ? ' 🏆 Top ' + rk.earlyLimit : ''}` : '';
      const wsTag = x.workshopId ? `${x.workshopId}-${(ws && ws.city) || x.city || ''}` : 'Direct';
      return `<div><strong>${ord} Reg. :</strong> ${esc(tInfo.fullDate)}${esc(timeTag)} <span style="color:${rk && rk.isEarlyEligible ? '#b45309' : '#1e40af'};font-weight:700;">(${esc(wsTag)}${esc(rankTag)})</span></div>`;
    }).join('');

    const logs = (db.followups || [])
      .filter(f => String(f.memberKey || String(f.mobile || '').replace(/\D/g, '').slice(-10) || '') === mk)
      .slice()
      .sort((a, b) => String(b.createdAt || b.date || '').localeCompare(String(a.createdAt || a.date || '')))
      .slice(0, 5);

    const logsHtml = logs.length
      ? logs.map(l => `<button type="button" class="ws-rep-log-link" data-view-fu-recording="${esc(l.id)}" title="क्लिक करके पूरी बातचीत व रिकॉर्डिंग देखें"><strong>${esc(fmtDateIN(l.date))}${l.time ? ' ' + esc(l.time) : ''}</strong> · <span style="color:#1e40af;">${esc(l.outcome || l.type || 'Call')}</span> — ${esc(l.note || '')}</button>`).join('')
      : '<div class="muted-note">कोई कॉल / फॉलोअप लॉग दर्ज नहीं है।</div>';

    strip.innerHTML = `
      <div class="ws-rep-detail-col" style="text-align:center;display:flex;flex-direction:column;justify-content:center;">
        <div class="ws-rep-detail-head-red">Details &amp; Log History</div>
        <div style="font-weight:800;color:#1e3a8a;font-size:12.5px;">${esc(String(selectedReg.name || '-').toUpperCase())}</div>
        <div style="font-weight:700;color:#334155;font-size:11px;">${esc(partyCity)}${selectedReg.mobile ? ' · ' + esc(selectedReg.mobile) : ''}</div>
        <div style="font-size:10.5px;font-weight:800;color:${selRank.isEarlyEligible ? '#b45309' : '#475569'};margin-top:2px;">⏱️ ${esc(selRank.info.fullDate)} · ${esc(selRank.info.time12)} · क्रम #${selRank.rank}/${selRank.total}${selRank.isEarlyEligible ? ` (🏆 प्रथम ${selRank.earlyLimit})` : ''}</div>
        ${selAttHtml}
      </div>
      <div class="ws-rep-detail-col">
        <div><strong>DATA SOURCE :</strong> <span style="color:#0f172a;font-weight:700;">${esc(srcDisplay)}</span></div>
        ${regDatesHtml || '<div class="muted-note">कोई पिछला रजिस्ट्रेशन नहीं</div>'}
      </div>
      <div class="ws-rep-detail-col">
        <div class="ws-rep-detail-head-blue">
          <span>LAST 5 CALL HISTORY / FOLLOW-UP</span>
          <button type="button" class="pg-act-btn" data-open-followup="${esc(mk)}" title="नया कॉल/फॉलोअप जोड़ें">+ Follow-up</button>
        </div>
        <div class="ws-rep-logs-scroll">${logsHtml}</div>
      </div>
    `;
  }

  function getFilteredWorkshopReportRows(membersByKey, rankMap, attRankMap) {
    const visitStats = getMemberVisitStatsMap();
    const mMap = membersByKey || getMembersByMobMap();
    const rMap = rankMap || getWorkshopRegRankMap(db.registrations);
    const aMap = attRankMap || getWorkshopAttRankMap(db.registrations);
    const filtered = getWorkshopReportScopedRows().filter(r => {
      const mk = getMemberKeyForReg(r);
      const vCnt = visitStats.countByKey[mk] || 1;
      if (wrSubTab === 'present') return r.status === 'Attended';
      if (wrSubTab === 'absent') return r.status === 'Absent';
      if (wrSubTab === 'purchased') return !!r.purchased;
      if (wrSubTab === 'first_five') return !!(rMap[r.id] && rMap[r.id].isEarlyEligible);
      if (wrSubTab === 'first_five_att') return !!(aMap[r.id] && aMap[r.id].isEarlyEligible);
      if (wrSubTab === 'emi') return isInstallmentSaleRecord(r);
      if (wrSubTab === 'fullpaid') return !!r.purchased && !isInstallmentSaleRecord(r);
      if (wrSubTab === 'installed') return !!r.purchased && !!r.softwareInstalled;
      if (wrSubTab === 'not_installed') return !!r.purchased && !r.softwareInstalled;
      if (wrSubTab === 'present_not_bought') return r.status === 'Attended' && !r.purchased;
      if (wrSubTab === 'regular_client') return isRegularClientRecord(r, mMap);
      if (wrSubTab === 'repeat') return vCnt > 1;
      if (wrSubTab === 'first_visit') return vCnt === 1;
      if (wrSubTab === 'rescheduled') return r.status === 'Rescheduled' || !!r.rescheduledFrom;
      return true;
    });
    return sortWorkshopReportRows(filtered, rMap, aMap);
  }

  /** Reset all Registration & Sales Report filters to default (all records). */
  function resetWorkshopReportFilters() {
    wrSubTab = 'all';
    workshopRepPage = 1;
    if ($('repWorkshopFilter')) $('repWorkshopFilter').value = 'all';
    if ($('repCityFilter')) $('repCityFilter').value = 'all';
    if ($('repStateFilter')) $('repStateFilter').value = 'all';
    if ($('repVisitFilter')) $('repVisitFilter').value = 'all';
    if ($('repModeFilter')) $('repModeFilter').value = 'all';
    if ($('repSearchInput')) $('repSearchInput').value = '';
  }

  /** Open Registration & Sales Report pre-filtered for a workshop stat pill. */
  function openWorkshopReportFiltered(wsId, visitMode, subTab) {
    if (!hasPermission(VIEW_PERM_MAP['r-workshop'])) return;
    wrSubTab = subTab || 'all';
    workshopRepPage = 1;
    _skipNextWorkshopFilterReset = true;
    navigateTo('r-workshop');
    if ($('repWorkshopFilter') && wsId) {
      const hasOpt = Array.from($('repWorkshopFilter').options).some(o => o.value === wsId);
      $('repWorkshopFilter').value = hasOpt ? wsId : 'all';
    }
    if ($('repCityFilter')) $('repCityFilter').value = 'all';
    if ($('repStateFilter')) $('repStateFilter').value = 'all';
    if ($('repModeFilter')) $('repModeFilter').value = 'all';
    if ($('repVisitFilter')) $('repVisitFilter').value = visitMode || 'all';
    if ($('repSearchInput')) $('repSearchInput').value = '';
    renderWorkshopReportView();
  }

  function renderWorkshopReportView() {
    if (_cloudFs && !_cloudFullPublicColsLoaded && !_cloudQuotaExhausted && !_repAutoPullAttempted) {
      _repAutoPullAttempted = true;
      pullFromFirestore(false, true);
    }
    const baseVisible = (db.registrations || []).filter(r => !(isDealerPartnerSession() && r.dealerId !== session.id));

    const wsSel = $('repWorkshopFilter');
    if (wsSel) {
      const prev = wsSel.value || 'all';
      const directCnt = baseVisible.filter(isDirectRegistrationRecord).length;
      wsSel.innerHTML =
        `<option value="all">ऑल डाटा (${baseVisible.length})</option>` +
        `<option value="direct">सीधा रजिस्ट्रेशन / Direct (${directCnt})</option>` +
        sortedWorkshops(db.workshops)
          .map(w => {
            const cnt = baseVisible.filter(r => r.workshopId === w.id).length;
            return `<option value="${esc(w.id)}">[${esc(w.id)}] ${esc(fmtDateIN(w.date))} · ${esc(w.city)}${w.venue ? ' — ' + esc(w.venue.split(',')[0]) : ''} (${cnt})</option>`;
          })
          .join('');
      if (Array.from(wsSel.options).some(o => o.value === prev)) wsSel.value = prev;
    }

    const citySel = $('repCityFilter');
    if (citySel) {
      const prevCity = citySel.value || 'all';
      const cities = Array.from(new Set(baseVisible.map(normalizeReportCityLabel).filter(Boolean))).sort((a, b) => a.localeCompare(b));
      citySel.innerHTML =
        '<option value="all">शहर (सभी)</option>' +
        cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      if (Array.from(citySel.options).some(o => o.value === prevCity)) citySel.value = prevCity;
    }

    const stateSel = $('repStateFilter');
    if (stateSel) {
      const prevState = stateSel.value || 'all';
      const states = Array.from(new Set(baseVisible.map(r => extractStateFromRecord(r, getWorkshopById(r.workshopId))).filter(Boolean))).sort((a, b) => a.localeCompare(b));
      stateSel.innerHTML =
        '<option value="all">राज्य (सभी)</option>' +
        states.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
      if (Array.from(stateSel.options).some(o => o.value === prevState)) stateSel.value = prevState;
    }

    const modeSel = $('repModeFilter');
    if (modeSel) {
      const prevMode = modeSel.value || 'all';
      const enabledCats = (db.categories || []).filter(c => c.enabled !== false);
      const mOpts = ['<option value="all">वर्कशॉप कैटेगरी (सभी)</option>'].concat(
        enabledCats.map(c => `<option value="${esc(c.id)}">${esc(c.name)}${c.typeLabel ? ' (' + esc(c.typeLabel) + ')' : ''}</option>`)
      );
      modeSel.innerHTML = mOpts.join('');
      if (Array.from(modeSel.options).some(o => o.value === prevMode)) modeSel.value = prevMode;
    }

    const membersByKey = getMembersByMobMap();
    const chosenWsVal = $('repWorkshopFilter')?.value || 'all';
    const dsTitleEl = $('wsRepDataSourceTitle');
    if (dsTitleEl) {
      if (chosenWsVal === 'direct') {
        dsTitleEl.textContent = 'सीधा रजिस्ट्रेशन (DIRECT)';
      } else if (chosenWsVal !== 'all') {
        const wObj = getWorkshopById(chosenWsVal);
        if (wObj) {
          const venueShort = wObj.venue ? String(wObj.venue).split(',')[0].trim() : '';
          dsTitleEl.textContent = `${wObj.id} ${venueShort ? venueShort.toUpperCase() + ' - ' : ''}${String(wObj.city || '').toUpperCase()}`;
        } else {
          dsTitleEl.textContent = chosenWsVal;
        }
      } else {
        dsTitleEl.textContent = 'ऑल डाटा';
      }
    }

    const rankMap = getWorkshopRegRankMap(db.registrations);
    const attRankMap = getWorkshopAttRankMap(db.registrations);
    const scopeRegs = getWorkshopReportScopedRows();
    const total = scopeRegs.length;
    const firstFiveCnt = scopeRegs.filter(r => rankMap[r.id] && rankMap[r.id].isEarlyEligible).length;
    const firstFiveAttCnt = scopeRegs.filter(r => attRankMap[r.id] && attRankMap[r.id].isEarlyEligible).length;
    const present = scopeRegs.filter(r => r.status === 'Attended').length;
    const absent = scopeRegs.filter(r => r.status === 'Absent').length;
    const bookedCnt = scopeRegs.filter(r => !!r.purchased).length;
    const presentNotBought = scopeRegs.filter(r => r.status === 'Attended' && !r.purchased).length;
    const regularClientCnt = scopeRegs.filter(r => isRegularClientRecord(r, membersByKey)).length;

    const presentPct = total > 0 ? ((present / total) * 100).toFixed(2).replace(/\.?0+$/, '') + '%' : '0%';
    const absentPct = total > 0 ? ((absent / total) * 100).toFixed(2).replace(/\.?0+$/, '') + '%' : '0%';
    const bookedPctBase = present > 0 ? present : total;
    const bookedPct = bookedPctBase > 0 ? ((bookedCnt / bookedPctBase) * 100).toFixed(2).replace(/\.?0+$/, '') + '%' : '0%';

    if (wrSubTab === 'emi' || wrSubTab === 'fullpaid') {
      wrSubTab = 'all';
    }

    const kpiItems = [
      { tab: 'all', title: 'कुल रजिस्ट्रेशन', num: total, pct: '' },
      { tab: 'first_five', title: '🏆 प्रथम 5 रजिस्टर्ड', num: firstFiveCnt, pct: '', extraCls: ' is-gold-card' },
      { tab: 'first_five_att', title: '⚡ प्रथम 5 अर्ली अटेंडेंस', num: firstFiveAttCnt, pct: '', extraCls: ' is-early-att-card' },
      { tab: 'present', title: 'उपस्थित (Present)', num: present, pct: presentPct },
      { tab: 'absent', title: 'अनुपस्थित (Absent)', num: absent, pct: absentPct },
      { tab: 'purchased', title: 'कुल बुकिंग', num: bookedCnt, pct: bookedPct },
      { tab: 'present_not_bought', title: 'उपस्थित किन्तु खरीद बाकी', num: presentNotBought, pct: '', extraCls: ' is-amber-card' },
      { tab: 'regular_client', title: 'अंश लैब रेगुलर क्लाइंट', num: regularClientCnt, pct: '', extraCls: ' is-green-card' }
    ];

    if ($('reportKpiGrid')) {
      $('reportKpiGrid').innerHTML = kpiItems
        .map(k => `<button type="button" class="ws-rep-kpi-box${k.extraCls || ''}${wrSubTab === k.tab ? ' active' : ''}" data-kpi-wrtab="${esc(k.tab)}">
            <div class="ws-rep-kpi-title">${esc(k.title)}</div>
            <div class="ws-rep-kpi-num">${k.num}</div>
            ${k.pct ? `<div class="ws-rep-kpi-pct">${esc(k.pct)}</div>` : ''}
          </button>`)
        .join('');
    }

    const visitStats = getMemberVisitStatsMap();
    const fuCountByKey = {};
    (db.followups || []).forEach(f => {
      const fk = String(f.memberKey || String(f.mobile || '').replace(/\D/g, '').slice(-10) || '');
      if (fk) fuCountByKey[fk] = (fuCountByKey[fk] || 0) + 1;
    });

    const rows = getFilteredWorkshopReportRows(membersByKey, rankMap, attRankMap);
    const wsLimitRaw = $('wsRepLimitSelect')?.value || '10';
    const wsPager = paginateReportRows(rows, wsLimitRaw, workshopRepPage);
    workshopRepPage = wsPager.page;
    const shownRows = wsPager.shown;
    if ($('wsRepCountBadge')) $('wsRepCountBadge').textContent = formatPagedCountLabel(wsPager);
    renderListPagerBar($('wsRepPagerBar'), 'wsrep', wsPager);

    let activeRow = shownRows.find(r => r.id === selectedWorkshopRepRegId) || shownRows[0] || rows[0] || null;
    selectedWorkshopRepRegId = activeRow ? activeRow.id : '';
    renderWorkshopReportDetailStrip(activeRow, membersByKey, rankMap, attRankMap);

    const wrap = $('wsReportBody');
    if (!wrap) return;
    const quotaNoticeHtml = _cloudQuotaExhausted
      ? '<div class="rule-alert-note mb-8" style="background:#fffbeb;border-color:#f59e0b;color:#92400e;">⚠️ Firebase फ्री क्लाउड कोटा समाप्त होने के कारण अभी लोकल डेटाबेस दिखाया जा रहा है (1:30 PM IST के बाद ऊपर <strong>🔄 ताज़ा डेटा लाएं</strong> दबाएँ)।</div>'
      : '';
    if (!rows.length) {
      let diagHtml = '';
      if (!baseVisible.length) {
        let reasonMsg = '';
        if (_cloudQuotaExhausted) {
          reasonMsg = '⚠️ <strong>कारण:</strong> Firebase फ्री दैनिक कोटा समाप्त हो गया है और इस ब्राउज़र के लोकल डेटाबेस में 0 रजिस्ट्रेशन सेव हैं।';
        } else if (_cloudLastColError) {
          reasonMsg = `⚠️ <strong>क्लाउड सिंक एरर:</strong> <code>${esc(_cloudLastColError)}</code>`;
        } else if (!_cloudFs) {
          reasonMsg = 'ℹ️ <strong>कारण:</strong> पोर्टल अभी ऑफ़लाइन (<code>file:///</code>) मोड में खुला है और इस ब्राउज़र में पहले डेटा साफ किया गया था (लोकल रजिस्ट्रेशन = 0)। लाइव क्लाउड डेटा देखने के लिए ऑनलाइन वेबसाइट लिंक खोलें या नीचे बटन से डिफ़ॉल्ट वर्कशॉप डेटा लोड करें।';
        } else if (_cloudFs && _cloudPullPromise && !_cloudFullPublicColsLoaded) {
          reasonMsg = '⏳ क्लाउड से ताज़ा रजिस्ट्रेशन व सेल डेटा लाया जा रहा है... कृपया 2 सेकंड प्रतीक्षा करें।';
        } else if (_cloudFullPublicColsLoaded && _cloudLastRegCount === 0) {
          reasonMsg = '⚠️ <strong>कारण:</strong> क्लाउड (Firebase Firestore) के <code>registrations</code> डेटाबेस में अभी <strong>0 रिकॉर्ड</strong> हैं — एडमिन ब्राउज़र से <strong>बैकअप व सेटिंग्स → Firebase Auth (Email/Password)</strong> में लॉगिन करके <strong>☁️ Cloud Push</strong> करने पर ही सभी डिवाइस में डेटा दिखेगा।';
        } else {
          reasonMsg = 'ℹ️ इस ब्राउज़र के डेटाबेस में अभी 0 रजिस्ट्रेशन हैं।';
        }
        const statusMeta = `स्थिति: <code>${esc(_cloudSyncState)}</code> · Cloud Regs: <strong>${_cloudLastRegCount !== null ? _cloudLastRegCount : 'जाँच नहीं हुई'}</strong>${_cloudLastColError ? ` · त्रुटि: <code>${esc(_cloudLastColError)}</code>` : ''}`;
        diagHtml = `
          <div class="card">
            <p class="muted-note" style="margin-bottom:6px;color:#0f172a;">${reasonMsg}</p>
            <p class="muted-note" style="margin-bottom:10px;font-size:11.5px;">${statusMeta}</p>
            <div class="table-actions">
              ${_cloudFs ? '<button type="button" class="btn btn-primary btn-sm" data-rep-retry-cloud="1">🔄 क्लाउड से फिर लाएं</button>' : ''}
              <button type="button" class="btn btn-outline-blue btn-sm" data-rep-load-default="1">📥 डिफ़ॉल्ट वर्कशॉप डेटा लोड करें</button>
            </div>
          </div>
        `;
      } else {
        const loadingHint = (_cloudFs && _cloudPullPromise && !_cloudFullPublicColsLoaded)
          ? '⏳ क्लाउड से ताज़ा डेटा लाया जा रहा है...'
          : 'चयनित फिल्टर में कोई रिकॉर्ड नहीं मिला। सभी रिकॉर्ड्स देखने के लिए ऊपर <strong>"🔄 ताज़ा डेटा लाएं"</strong> दबाएँ।';
        diagHtml = `<div class="card"><p class="muted-note">${loadingHint}</p></div>`;
      }
      wrap.innerHTML = quotaNoticeHtml + diagHtml;
      return;
    }

    wrap.innerHTML = quotaNoticeHtml + `
      <div class="party-sheet-scroll ws-rep-sheet-scroll">
        <table class="party-grid-table ws-rep-grid-table">
          <thead>
            <tr>
              <th class="pg-sr">#</th>
              <th>Firm / Studio</th>
              <th>Party Name</th>
              <th>Mobile No.</th>
              <th class="pg-th-stack">Reg. Time<br>&amp; Order</th>
              <th>Type</th>
              <th style="text-align:center;">Att.</th>
              <th class="pg-th-stack">AI POWER<br>PURCHASE</th>
              <th class="pg-th-stack">अंश लैब<br>रेगुलर क्लाइंट</th>
              <th>Address</th>
              <th>Data Source</th>
              <th>E-Mail</th>
              <th style="text-align:center;">Follow-up</th>
            </tr>
          </thead>
          <tbody>
            ${shownRows
        .map((r, idx) => {
          const ws = getWorkshopById(r.workshopId);
          const stateShort = formatPartyStateShort(extractStateFromRecord(r, ws));
          const cityRaw = normalizeReportCityLabel(r) || (ws && ws.city ? String(ws.city).toUpperCase() : '-');
          const cityShort = cityRaw.length > 16 ? (cityRaw.slice(0, 15) + '…') : cityRaw;
          const firmTitle = (r.studio && String(r.studio).trim()) || r.name || '-';
          const typeShort = String(r.businessType || '-')
            .replace(/Album Designer/gi, 'Designer')
            .replace(/Freelancer/gi, 'FL')
            .replace(/Video Editor/gi, 'Video')
            .replace(/CSC\s*\/\s*Online Job/gi, 'CSC');
          const addrFull = String(r.address || cityRaw || '-').trim();

          const attRankMeta = r.status === 'Attended' ? (attRankMap[r.id] || null) : null;
          const attHtml = buildRegAttendanceCellHtml(r, attRankMeta);

          const memberKey = getMemberKeyForReg(r);
          const mem = membersByKey[memberKey] || null;
          const fuCount = fuCountByKey[memberKey] || 0;
          const visitTot = visitStats.countByKey[memberKey] || 1;
          const visitNo = visitStats.indexByRegId[r.id] || 1;
          const isRegClient = isRegularClientRecord(r, membersByKey);

          const srcKey = (mem && mem.dataSource) || r.dataSource || 'WORKSHOP REGISTRATION';
          const srcMeta = getPartySourceMeta(srcKey);
          const srcDet = (mem && mem.sourceDetail) || r.sourceDetail || r.workshopId || 'Direct';
          const showDet = srcDet && srcDet.toLowerCase() !== srcMeta.label.toLowerCase();
          const emailVal = String((mem && mem.email) || r.email || '').trim();
          const isSelected = r.id === selectedWorkshopRepRegId;
          const rankMeta = rankMap[r.id] || { rank: idx + 1, total: rows.length, earlyLimit: 5, isEarlyEligible: false, info: getRegTimestampInfo(r) };
          const rankCls = rankMeta.isEarlyEligible ? ' is-top5' : '';
          const rowCls = [isSelected ? 'is-selected-row' : '', rankMeta.isEarlyEligible ? 'is-top5-row' : ''].filter(Boolean).join(' ');

          return `<tr data-wsrep-select="${esc(r.id)}" class="${rowCls}" style="cursor:pointer;">
                  <td class="pg-sr">${wsPager.startIdx + idx + 1}</td>
                  <td class="pg-clip" title="${esc(firmTitle)} · ${esc(cityRaw)} (${esc(stateShort)})"><strong>${esc(firmTitle)}</strong> <span class="muted-note" style="font-size:10px;">${esc(cityShort)}${stateShort ? ' (' + esc(stateShort) + ')' : ''}</span></td>
                  <td class="pg-clip" title="${esc(r.name || '')} · ${esc(r.workshopId || 'Direct')}"><strong>${esc(String(r.name || '-').toUpperCase())}</strong> <span class="muted-note" style="font-size:10px;">${esc(r.workshopId || 'Direct')}${visitTot > 1 ? ` 🔁${visitNo}/${visitTot}` : ''}</span></td>
                  <td><strong>${esc(r.mobile || '-')}</strong></td>
                  <td class="pg-time" title="रजिस्ट्रेशन दिनांक: ${esc(rankMeta.info.fullDate)} · समय: ${esc(rankMeta.info.time12)} · क्रम #${rankMeta.rank}/${rankMeta.total}${rankMeta.isEarlyEligible ? ` (🏆 प्रथम ${rankMeta.earlyLimit} स्पेशल डिस्काउंट पात्र)` : ''}">
                    <div class="ws-time-top-line">
                      <span class="ws-time-rank-pill${rankCls}">${rankMeta.isEarlyEligible ? '🏆 ' : ''}#${rankMeta.rank}</span>
                      <span class="ws-time-clock">${esc(rankMeta.info.time12)}</span>
                    </div>
                    <div class="muted-note" style="font-size:10px;">${esc(rankMeta.info.shortDate)}${rankMeta.isEarlyEligible ? ` · <span class="ws-top5-tag">प्रथम ${rankMeta.earlyLimit}</span>` : ''}</div>
                  </td>
                  <td class="pg-type" title="${esc(r.businessType || '')}">${esc(typeShort.toUpperCase() || '-')}</td>
                  <td class="pg-center">${attHtml}</td>
                  <td class="pg-center">${buildAiPurchaseToggleBtnHtml(r, r.purchased)}</td>
                  <td class="pg-center">
                    <button type="button" class="${isRegClient ? 'ws-grid-tick-btn' : 'ws-grid-mark-btn'}" data-toggle-regular-client="${esc(r.id)}" title="${isRegClient ? 'अंश लैब रेगुलर क्लाइंट सक्रिय (हटाने हेतु क्लिक करें)' : 'अंश लैब रेगुलर क्लाइंट चिह्नित करें'}">
                      ${isRegClient ? '✔' : 'Mark'}
                    </button>
                  </td>
                  <td class="pg-addr" title="${esc(addrFull)}">${esc(addrFull)}</td>
                  <td title="${esc(srcMeta.label)}${showDet ? ' — ' + esc(srcDet) : ''}"><span class="pg-src-pill" style="${srcMeta.style}">${esc(srcMeta.short)}</span>${showDet ? ` <strong>${esc(srcDet)}</strong>` : ''}</td>
                  <td class="pg-email" title="${esc(emailVal)}">${emailVal ? `<span style="color:#15803d;font-weight:700;">${esc(emailVal)}</span>` : '<span style="color:#b45309;">Pending</span>'}</td>
                  <td class="pg-center">
                    <button type="button" class="pg-act-btn" data-open-followup="${esc(memberKey)}" title="फॉलोअप / कॉल हिस्ट्री">
                      फॉलोअप${fuCount > 0 ? ` (${fuCount})` : ''}
                    </button>
                  </td>
                </tr>`;
        })
        .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function getMemberActivityGroups() {
    const visibleRegs = (db.registrations || []).filter(r => !(isDealerPartnerSession() && r.dealerId !== session.id));
    const membersByKey = getMembersByMobMap();
    const groupsMap = {};
    visibleRegs.forEach(r => {
      const key = getMemberKeyForReg(r);
      if (!groupsMap[key]) {
        groupsMap[key] = {
          memberKey: key,
          mobile: String(r.mobile || '').replace(/\D/g, '').slice(-10) || String(r.mobile || ''),
          name: r.name || '-',
          studio: r.studio || '',
          businessType: r.businessType || '',
          address: r.address || '',
          city: normalizeReportCityLabel(r) || '-',
          state: formatPartyStateShort(extractStateFromRecord(r, getWorkshopById(r.workshopId))),
          email: r.email || '',
          regs: []
        };
      }
      const g = groupsMap[key];
      if (!g.studio && r.studio) g.studio = r.studio;
      if (!g.businessType && r.businessType) g.businessType = r.businessType;
      if (!g.address && r.address) g.address = r.address;
      if (!g.email && r.email) g.email = r.email;
      if (g.city === '-') g.city = normalizeReportCityLabel(r) || '-';
      g.regs.push(r);
    });

    // Include Party Master records (e.g. Photographer Sangh / WhatsApp Group imports) that have no registration rows yet
    (db.members || []).forEach(m => {
      if (!m || (isDealerPartnerSession() && m.dealerId !== session.id)) return;
      const mob = String(m.mobile || '').replace(/\D/g, '').slice(-10);
      const key = mob.length === 10 ? mob : ('ID:' + String(m.id || ''));
      if (!key || key === 'ID:' || groupsMap[key]) return;
      groupsMap[key] = {
        memberKey: key,
        mobile: mob || String(m.mobile || ''),
        name: m.name || '-',
        studio: m.studio || '',
        businessType: m.businessType || '',
        address: m.address || '',
        city: String(m.clientCity || '-').trim().toUpperCase() || '-',
        state: formatPartyStateShort(m.state || extractStateFromRecord(m, null)),
        email: m.email || '',
        regs: []
      };
    });

    const fuMap = {};
    (db.followups || []).forEach(f => {
      const fk = String(f.memberKey || String(f.mobile || '').replace(/\D/g, '').slice(-10) || '');
      if (!fk) return;
      if (!fuMap[fk]) fuMap[fk] = [];
      fuMap[fk].push(f);
    });

    return Object.values(groupsMap)
      .map(g => {
        const mem = membersByKey[g.memberKey] || null;
        if (mem) {
          if (mem.name) g.name = mem.name;
          if (mem.studio) g.studio = mem.studio;
          if (mem.address) g.address = mem.address;
          if (mem.email) g.email = mem.email;
          if (mem.clientCity) g.city = String(mem.clientCity).trim().toUpperCase();
          if (mem.businessType) g.businessType = mem.businessType;
          if (Array.isArray(mem.businessTypes) && mem.businessTypes.length) g.businessTypes = mem.businessTypes.slice();
          if (mem.businessOther !== undefined) g.businessOther = mem.businessOther;
        }
        const sortedRegs = g.regs.slice().sort((a, b) => {
          const da = normalizeExcelDate(a.regDate || a.createdAt || a.date) || '9999-12-31';
          const dbDt = normalizeExcelDate(b.regDate || b.createdAt || b.date) || '9999-12-31';
          return da.localeCompare(dbDt);
        });
        const firstReg = sortedRegs[0] || {};
        const wsSorted = g.regs.slice().sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31'));
        const firstWsReg = wsSorted[0] || {};
        const firstWsObj = getWorkshopById(firstWsReg.workshopId);

        const attendedCount = g.regs.filter(x => x.status === 'Attended').length;
        const purchasedRegs = g.regs.filter(x => !!x.purchased);
        const primaryPurch = purchasedRegs[0] || null;
        const isPurchased = purchasedRegs.length > 0;
        const isInstalled = purchasedRegs.some(x => !!x.softwareInstalled);
        const totalPaid = purchasedRegs.reduce((s, x) => s + (x.paidAmount !== undefined ? Number(x.paidAmount) || 0 : Number(x.finalAmount) || 0), 0);
        const totalDue = purchasedRegs.reduce((s, x) => s + (Number(x.balanceAmount) || 0), 0);
        const primaryAttReg = wsSorted.find(x => x.status === 'Attended') || wsSorted[wsSorted.length - 1] || null;
        const primaryPurchReg = purchasedRegs[0] || wsSorted[wsSorted.length - 1] || null;
        const logs = (fuMap[g.memberKey] || []).slice().sort((a, b) => String(b.createdAt || b.date || '').localeCompare(String(a.createdAt || a.date || '')));
        const waCount = logs.filter(isWhatsappFollowupLog).length;
        const callCount = logs.length - waCount;
        const customerCategory = getMemberCustomerCategory(mem, g.regs);
        const isRegularClient = customerCategory === 'regular';
        const rawSrc = (mem && mem.dataSource) || firstReg.dataSource || (g.regs.length > 0 ? 'WORKSHOP REGISTRATION' : '');
        const srcMeta = getPartySourceMeta(rawSrc);
        const sourceDetail = String((mem && mem.sourceDetail) || firstReg.sourceDetail || firstWsReg.workshopId || (g.regs.length ? 'Direct' : '')).trim();
        const workshopIds = Array.from(new Set(g.regs.map(r => (r.workshopId && String(r.workshopId).toLowerCase() !== 'direct') ? String(r.workshopId) : 'Direct')));

        return Object.assign(g, {
          regs: wsSorted,
          firstRegDate: normalizeExcelDate(firstReg.regDate || firstReg.createdAt || firstReg.date || (mem && mem.joinedDate)),
          firstWorkshopLabel: firstWsReg.workshopId
            ? `${fmtDateIN(firstWsReg.date || (firstWsObj && firstWsObj.date))} · ${normalizeReportCityLabel(firstWsReg) || (firstWsObj && firstWsObj.city) || firstWsReg.workshopId}`
            : (firstWsReg.date ? fmtDateIN(firstWsReg.date) : '-'),
          attendedCount,
          isPurchased,
          isInstalled,
          primaryAttReg,
          primaryPurchReg,
          waCount,
          callCount,
          customerCategory,
          isRegularClient,
          primaryPurch,
          totalPaid,
          totalDue,
          dataSource: srcMeta.key,
          sourceLabel: srcMeta.label,
          sourceShort: srcMeta.short,
          sourceStyle: srcMeta.style,
          sourceDetail,
          workshopIds,
          logs,
          latestLog: logs[0] || null
        });
      })
      .sort((a, b) => {
        const fuDiff = b.logs.length - a.logs.length;
        if (fuDiff !== 0) return fuDiff;
        return (a.name || '').localeCompare(b.name || '');
      });
  }

  const CALL_AUDIO_IDB_NAME = 'ai_power_album_call_audio_v1';
  const CALL_AUDIO_STORE = 'recordings';
  let _fuSpeechRec = null;
  let _fuSpeechMode = ''; // '' | 'call' | 'speak'
  let _fuVoiceLangPref = 'hi-IN';
  let _fuVoiceManualStop = true;
  let _fuVoiceRestartTimer = null;
  let _fuCallStartMs = 0;
  let _fuCallDurationSec = 0;
  let _fuCallTimerInterval = null;
  let _fuWasCallCaptured = false;
  let _fuActiveModalLogId = '';
  let _fuActiveAudioObjectUrl = '';
  let _fuResumeSpeechFn = null;

  const CALL_ANALYSIS_RULES = [
    { key: 'not_interested', tag: 'मना / अभी नहीं', outcome: 'Not Interested / मना', score: 4, re: /(नहीं\s*चाहिए|नही\s*चाहिए|नहीं\s*लेना|नही\s*लेना|अभी\s*नहीं|बजट\s*नहीं|मना\s*कर|नॉट\s*इंटरेस्टेड|not\s*interested|no\s*need|don'?t\s*want|पहले\s*से\s*(?:है|चला|use))/i },
    { key: 'no_answer', tag: 'रिस्पॉन्स नहीं', outcome: 'No Answer / बंद', score: 4, re: /(नहीं\s*उठा|उठाया\s*नहीं|रिंग\s*जा|स्विच\s*ऑफ|switched\s*off|not\s*reachable|कवरेज|गलत\s*नंबर|wrong\s*number|कॉल\s*काट|रिजेक्ट)/i },
    { key: 'payment', tag: 'पेमेंट / कीमत', outcome: 'Payment / कीमत', score: 4, re: /(पेमेंट|पैसे|पैसा|रुपए|रुपये|₹|हजार|टोकन|token|किश्त|ईएमआई|emi|रेट|प्राइस|कीमत|price|डिस्काउंट|ऑफर|बकाया|due|बैलेंस|अमाउंट|ट्रांसफर|upi|phonepe|gpay)/i },
    { key: 'install', tag: 'इंस्टॉल / सपोर्ट', outcome: 'Install / सपोर्ट', score: 4, re: /(इंस्टॉल|install|सेटअप|setup|लाइसेंस|license|फॉर्मेट|format|एनीडेस्क|anydesk|टिमव्यूअर|teamviewer|दिक्कत|प्रॉब्लम|problem|एरर|error|अपडेट|update|सपोर्ट|support|चालू\s*कर)/i },
    { key: 'demo', tag: 'डेमो / ट्रेनिंग', outcome: 'Demo / ट्रेनिंग', score: 3, re: /(डेमो|demo|ट्रायल|trial|ट्रेनिंग|training|दिखा|सीख|सैंपल|sample|चेक\s*कर)/i },
    { key: 'interest', tag: 'खरीद / रुचि', outcome: 'Positive / रुचि', score: 3, re: /(?:चाहिए|लेना\s*है|खरीद|बुक|ऑर्डर|\bbook\b|\border\b|इंटरेस्ट|interested|पसंद|फाइनल|लेंगे|ले\s*लें|confirm|कन्फर्म|तैयार|पॉजिटिव|positive)|(?:^|\s)(?:हाँ|हां|\bready\b)(?=\s|[।.,!?]|$)/i },
    { key: 'callback', tag: 'कॉल बैक / समय', outcome: 'Callback / बाद में', score: 3, re: /(?:^|\s)(?:बाद\s*में|कल|परसों|अगले|सोमवार|मंगलवार|बुधवार|गुरुवार|शुक्रवार|शनिवार|रविवार|हफ्ते|सप्ताह|महीने|व्यस्त|बिजी|\bbusy\b|मीटिंग|कस्टमर\s*हैं|कॉल\s*बैक|\bcallback\b|\blater\b|\btomorrow\b|शाम|सुबह|दोपहर)(?=\s|[।.,!?]|$)|(?:\d{1,2}\s*(?:तारीख|बजे))/i },
    { key: 'workshop', tag: 'वर्कशॉप चर्चा', outcome: 'Workshop / मीटिंग', score: 2, re: /(वर्कशॉप|workshop|प्रोग्राम|हॉल|रजिस्ट्रेशन|अटेंड|attend|बिलासपुर|रायपुर|मुंगेली|चंपा)/i }
  ];

  /** Open local IndexedDB store for call audio recordings without bloating localStorage. */
  function openCallAudioDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(CALL_AUDIO_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const idb = req.result;
        if (!idb.objectStoreNames.contains(CALL_AUDIO_STORE)) {
          idb.createObjectStore(CALL_AUDIO_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
    });
  }

  /** Fetch saved audio Blob record for a followup log from IndexedDB. */
  async function getCallAudioRecord(logId) {
    if (!logId) return null;
    try {
      const idb = await openCallAudioDb();
      return await new Promise(resolve => {
        const tx = idb.transaction(CALL_AUDIO_STORE, 'readonly');
        const req = tx.objectStore(CALL_AUDIO_STORE).get(String(logId));
        req.onsuccess = () => { idb.close(); resolve(req.result || null); };
        req.onerror = () => { idb.close(); resolve(null); };
      });
    } catch (e) {
      return null;
    }
  }

  /** Delete local IndexedDB audio record when a followup entry is removed. */
  async function deleteCallAudioRecord(logId) {
    if (!logId) return;
    try {
      const idb = await openCallAudioDb();
      await new Promise(resolve => {
        const tx = idb.transaction(CALL_AUDIO_STORE, 'readwrite');
        tx.objectStore(CALL_AUDIO_STORE).delete(String(logId));
        tx.oncomplete = () => { idb.close(); resolve(); };
        tx.onerror = () => { idb.close(); resolve(); };
      });
    } catch (e) { }
  }

  /** Format call/recording seconds as MM:SS. */
  function formatCallDuration(sec) {
    const total = Math.max(0, Math.round(Number(sec) || 0));
    const mins = Math.floor(total / 60);
    const rem = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  /** Launch the device phone dialer via tel: without navigating away from the portal. */
  function triggerPartyMobileCall(rawMobile, partyName) {
    const raw = String(rawMobile || '').trim();
    const digits = raw.replace(/\D/g, '');
    const telNum = digits.length >= 10
      ? (digits.length === 10 ? `+91${digits}` : `+${digits}`)
      : raw.replace(/[^\d+]/g, '');
    if (!telNum) {
      showToast('⚠️ इस पार्टी का मोबाइल नंबर दर्ज नहीं है — केवल लाइव टेक्स्ट टाइपिंग चालू है।', 4000);
      return false;
    }
    const a = document.createElement('a');
    a.href = `tel:${telNum}`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`📞 ${partyName || telNum} (${telNum}) पर कॉल शुरू — आपकी बातचीत लाइव टेक्स्ट में सेव हो रही है!`, 4200);
    return true;
  }

  /** Trim text cleanly on word boundary up to maxLen characters. */
  function trimSummaryAtWord(text, maxLen) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const slice = clean.slice(0, maxLen - 1);
    const lastSpace = slice.lastIndexOf(' ');
    let cut = lastSpace > Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice;
    cut = cut.replace(/[,;:\-।.]+$/, '').trim();
    cut = cut.replace(/\s+(?:और|व|तथा|या|कि|तो|लेकिन|पर|से|में|को|का|की|के)$/i, '').trim();
    return cut + '…';
  }

  /** Analyze a spoken/typed call transcript into a concise 1-line summary, tags, and status. */
  function analyzeCallTranscript(rawText) {
    const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return { summary: '', outcome: '', tags: [], isCondensed: false };

    const matchedRules = CALL_ANALYSIS_RULES.filter(r => r.re.test(clean));
    const hasNotInterested = matchedRules.some(r => r.key === 'not_interested');
    const filteredRules = hasNotInterested
      ? matchedRules.filter(r => r.key !== 'interest')
      : matchedRules;

    const tags = filteredRules.slice(0, 2).map(r => r.tag);
    let outcome = '';
    if (filteredRules.some(r => r.key === 'interest') && filteredRules.some(r => r.key === 'payment')) {
      outcome = 'Positive / पेमेंट चर्चा';
    } else if (filteredRules.length) {
      outcome = filteredRules[0].outcome;
    } else if (clean.length > 60) {
      outcome = 'Call Done';
    }

    const moneyMatch = clean.match(/(?:^|\s)((?:₹\s*)?\d[\d,]*(?:\s*(?:हजार|लाख|रुपए|रुपये|rs\.?|\/-))|\d{3,6}(?=\s+(?:दे|देंगे|भेज|टोकन|एडवांस|advance|paid|due)))(?=\s|[।.,]|$)/i);
    const timeMatch = clean.match(/(?:^|\s)((?:आज|कल|परसों|अगले\s*(?:हफ्ते|सप्ताह|महीने)|सोमवार|मंगलवार|बुधवार|गुरुवार|शुक्रवार|शनिवार|रविवार|\d{1,2}\s*(?:तारीख|बजे))(?:\s*(?:सुबह|दोपहर|शाम|रात|\d{1,2}\s*बजे))?)(?=\s|[।.,]|$)/i);
    const moneyStr = moneyMatch ? moneyMatch[1].trim() : '';
    const timeStr = timeMatch ? timeMatch[1].trim() : '';

    if (clean.length <= 75) {
      return { summary: clean, outcome, tags, isCondensed: false };
    }

    // Strip common opening greetings from unpunctuated speech before scoring clauses.
    let body = clean;
    const greetingPrefixRe = /^(?:नमस्ते(?:\s*(?:सर|जी))?|नमस्कार(?:\s*(?:सर|जी))?|हेलो(?:\s*(?:सर|जी))?|हैलो(?:\s*(?:सर|जी))?|प्रणाम|गुड\s*(?:मॉर्निंग|आफ्टरनून|इवनिंग)|हाय|जी(?:\s*(?:सर|हां|हाँ))?|हां\s*जी|हाँ\s*जी|अच्छा\s*जी|कैसे\s*हैं(?:\s*आप)?(?:\s*सर)?|मैं\s+[^।.\n]{2,38}?(?:से|लैब\s*से)\s*बोल\s*(?:रहा|रही)\s*(?:हूं|हूँ))[,\s।.-]*/i;
    for (let i = 0; i < 4; i++) {
      const nextBody = body.replace(greetingPrefixRe, '').trim();
      if (nextBody === body || nextBody.length < 25) break;
      body = nextBody;
    }

    const rawChunks = body
      .split(/[।.!?\n]+|,\s+|\s+(?=(?:लेकिन|परंतु|मगर|बोले\s*कि|कहा\s*कि|बताया\s*कि|तो\s+बोले|इसलिए|because|but|so)\s+)/i)
      .map(s => s.replace(/^(?:कि|और|तो|बोले\s*कि|कहा\s*कि|बताया\s*कि|बोले|बोला)\s+/i, '').trim())
      .filter(s => s.length >= 12);

    const fillerOnlyRe = /^(?:नमस्ते|नमस्कार|हेलो|ठीक\s*है|अच्छा|जी\s*सर|हां\s*जी|धन्यवाद|ओके|ok|thank\s*you)[\sसरजी]*$/i;
    const scored = (rawChunks.length ? rawChunks : [body]).map((chunk, idx) => {
      let score = idx === 0 ? 1 : 0;
      filteredRules.forEach(r => { if (r.re.test(chunk)) score += r.score; });
      if (moneyStr && chunk.includes(moneyStr)) score += 3;
      if (timeStr && chunk.includes(timeStr)) score += 3;
      if (chunk.length >= 20 && chunk.length <= 95) score += 2;
      if (fillerOnlyRe.test(chunk)) score -= 5;
      return { chunk, score, idx };
    }).sort((a, b) => (b.score - a.score) || (a.idx - b.idx));

    let core = scored[0] ? scored[0].chunk : body;
    if (scored.length > 1 && core.length < 48 && scored[1].score > 0 && !core.includes(scored[1].chunk)) {
      const combined = `${core}, ${scored[1].chunk}`;
      if (combined.length <= 96) core = combined;
    }

    const prefixParts = [];
    if (tags.length) prefixParts.push(tags[0]);
    if (moneyStr && !core.includes(moneyStr)) prefixParts.push(moneyStr);
    if (timeStr && !core.includes(timeStr) && prefixParts.length < 2) prefixParts.push(timeStr);

    const lead = prefixParts.length ? `${prefixParts.join(' · ')}: ` : '';
    const summary = trimSummaryAtWord(`${lead}${core}`, 110);
    return { summary, outcome, tags, isCondensed: summary !== clean };
  }

  /** Update the compact live speech/call text status bar under #fuNoteInput. */
  function updateFuCallStatusBanner() {
    const bar = $('fuCallCaptureStatus');
    if (!bar) return;
    const textVal = ($('fuNoteInput')?.value || '').trim();
    const wordCnt = textVal ? textVal.split(/\s+/).filter(Boolean).length : 0;
    const isLive = !_fuVoiceManualStop || Boolean(_fuSpeechRec);

    if (isLive) {
      bar.classList.remove('hidden');
      bar.classList.add('is-live');
      if (_fuSpeechMode === 'call') {
        const sec = _fuCallStartMs ? Math.floor((Date.now() - _fuCallStartMs) / 1000) : 0;
        bar.innerHTML = `<span>🔴 कॉल टेक्स्ट रिकॉर्डिंग चालू — <strong>${formatCallDuration(sec)}</strong> · ${wordCnt} शब्द</span><span>बात पूरी होने पर <strong>🔴 कॉल बंद करें</strong> या <strong>💾 सेव करें</strong> दबाएं</span>`;
      } else {
        bar.innerHTML = `<span>🎤 बोलकर लिखना चालू — ${wordCnt} शब्द</span><span>रोकने के लिए <strong>🔴 रोकें</strong> या <strong>💾 सेव करें</strong> दबाएं</span>`;
      }
      return;
    }

    bar.classList.remove('is-live');
    if (_fuWasCallCaptured && textVal) {
      const durLbl = _fuCallDurationSec > 0 ? `${formatCallDuration(_fuCallDurationSec)} · ` : '';
      bar.classList.remove('hidden');
      bar.innerHTML = `<span>✅ बातचीत का टेक्स्ट तैयार (${durLbl}${wordCnt} शब्द)</span><span><strong>💾 सेव करें</strong> पर क्लिक करते ही पूरा टेक्स्ट व फाइनल रिजल्ट नीचे सेव हो जाएगा</span>`;
      return;
    }

    bar.classList.add('hidden');
    bar.innerHTML = '';
  }

  /** Sync Call and Speak button visual states cleanly. */
  function syncFuSpeechButtonsUI() {
    const callBtn = $('fuVoiceMicBtn');
    const speakBtn = $('fuSpeakBtn');
    const isCallOn = !_fuVoiceManualStop && _fuSpeechMode === 'call';
    const isSpeakOn = !_fuVoiceManualStop && _fuSpeechMode === 'speak';
    if (callBtn) {
      callBtn.classList.toggle('is-listening', isCallOn);
      callBtn.textContent = isCallOn ? '🔴 कॉल बंद करें' : '📞 कॉल';
    }
    if (speakBtn) {
      speakBtn.classList.toggle('is-listening', isSpeakOn);
      speakBtn.textContent = isSpeakOn ? '🔴 रोकें' : '🎤 बोलें';
    }
  }

  /** Stop active continuous speech capture cleanly and reset Call/Speak buttons. */
  function finalizeFollowupCallCapture() {
    _fuVoiceManualStop = true;
    _fuSpeechMode = '';
    _fuResumeSpeechFn = null;
    clearTimeout(_fuVoiceRestartTimer);
    clearInterval(_fuCallTimerInterval);
    _fuCallTimerInterval = null;
    if (_fuCallStartMs) {
      _fuCallDurationSec = Math.max(_fuCallDurationSec, Math.round((Date.now() - _fuCallStartMs) / 1000));
      _fuCallStartMs = 0;
    }
    if (_fuSpeechRec) {
      try { _fuSpeechRec.stop(); } catch (e) { }
      _fuSpeechRec = null;
    }
    syncFuSpeechButtonsUI();
    updateFuCallStatusBanner();
    return Promise.resolve();
  }

  /** Stop active continuous speech capture cleanly without auto-restart. */
  function stopFollowupVoiceDictation(resetPending) {
    if (resetPending) {
      _fuCallDurationSec = 0;
      _fuWasCallCaptured = false;
    }
    finalizeFollowupCallCapture();
  }

  /** Toggle Call (tel: + one-way text capture) or Speak (voice-to-text typing only). */
  function toggleFollowupSpeechMode(mode) {
    const targetMode = mode === 'speak' ? 'speak' : 'call';
    const langSel = $('fuVoiceLang');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!_fuVoiceManualStop && _fuSpeechMode === targetMode) {
      finalizeFollowupCallCapture();
      showToast(targetMode === 'call'
        ? '✔ कॉल टेक्स्ट रिकॉर्डिंग रोकी गई — अब "💾 सेव करें" दबाएं।'
        : '✔ वॉइस टाइपिंग रोकी गई।');
      return;
    }

    if (!_fuVoiceManualStop || _fuSpeechRec) {
      finalizeFollowupCallCapture();
    }

    if (targetMode === 'speak' && !SR) {
      showToast('⚠️ आपका ब्राउज़र वॉइस टाइपिंग सपोर्ट नहीं करता — कृपया Google Chrome या Microsoft Edge उपयोग करें।', 5000);
      return;
    }

    if (langSel && langSel.value) _fuVoiceLangPref = langSel.value;
    if (targetMode === 'call' && $('fuTypeSelect') && !($('fuEditLogId')?.value || '').trim()) {
      $('fuTypeSelect').value = 'Call';
    }

    _fuVoiceManualStop = false;
    _fuSpeechMode = targetMode;
    _fuWasCallCaptured = true;
    if (targetMode === 'call') {
      _fuCallDurationSec = 0;
      _fuCallStartMs = Date.now();
      clearInterval(_fuCallTimerInterval);
      _fuCallTimerInterval = setInterval(updateFuCallStatusBanner, 1000);
    } else {
      _fuCallStartMs = 0;
      clearInterval(_fuCallTimerInterval);
      _fuCallTimerInterval = null;
    }
    syncFuSpeechButtonsUI();
    updateFuCallStatusBanner();

    const startRecSession = () => {
      if (_fuVoiceManualStop || !SR || _fuSpeechRec) return;
      const committedText = ($('fuNoteInput')?.value || '').trim();
      const rec = new SR();
      rec.lang = _fuVoiceLangPref || 'hi-IN';
      rec.interimResults = true;
      rec.continuous = true;
      _fuSpeechRec = rec;
      syncFuSpeechButtonsUI();
      rec.onresult = ev => {
        let sessionFinal = '';
        let sessionInterim = '';
        for (let i = 0; i < ev.results.length; i++) {
          const t = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) sessionFinal += t + ' ';
          else sessionInterim += t + ' ';
        }
        const combined = [committedText, sessionFinal.trim(), sessionInterim.trim()].filter(Boolean).join(' ');
        if ($('fuNoteInput')) $('fuNoteInput').value = combined;
        updateFuCallStatusBanner();
      };
      rec.onerror = err => {
        const code = err && err.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          finalizeFollowupCallCapture();
          showToast('⚠️ माइक्रोफोन की अनुमति दें (ब्राउज़र में Allow Mic चुनें)।', 4000);
        }
      };
      rec.onend = () => {
        _fuSpeechRec = null;
        if (_fuVoiceManualStop) return;
        clearTimeout(_fuVoiceRestartTimer);
        if (document.hidden) return;
        _fuVoiceRestartTimer = setTimeout(() => {
          if (!_fuVoiceManualStop && $('fuNoteInput')) startRecSession();
        }, 150);
      };
      try {
        rec.start();
      } catch (e) {
        _fuSpeechRec = null;
      }
    };

    _fuResumeSpeechFn = startRecSession;

    if (SR) {
      startRecSession();
    } else {
      showToast('⚠️ लाइव टेक्स्ट टाइपिंग केवल Chrome / Edge में चलती है — कॉल डायल हो रही है।', 4500);
    }

    if (targetMode === 'call') {
      const partyMob = ($('fuTargetMobile')?.value || '').trim();
      const partyName = ($('fuTargetName')?.value || '').trim();
      triggerPartyMobileCall(partyMob, partyName);
    }
  }

  function toggleFollowupVoiceDictation() {
    toggleFollowupSpeechMode('call');
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !_fuVoiceManualStop && !_fuSpeechRec && typeof _fuResumeSpeechFn === 'function' && $('fuNoteInput')) {
      _fuResumeSpeechFn();
    }
  });

  /** Close recording detail modal and revoke any temporary object URL. */
  function closeFuRecordingModal() {
    if (_fuActiveAudioObjectUrl) {
      try { URL.revokeObjectURL(_fuActiveAudioObjectUrl); } catch (e) { }
      _fuActiveAudioObjectUrl = '';
    }
    _fuActiveModalLogId = '';
    $('fuRecordingModal')?.classList.add('hidden');
  }

  /** Render optional legacy audio player only if a local recording exists for this log. */
  async function hydrateFuRecordingModalAudio(log) {
    const slot = $('fuRecAudioSlot');
    if (!slot || !log) return;
    const rec = await getCallAudioRecord(log.id);
    if (_fuActiveModalLogId !== log.id) return;
    if (rec && rec.blob) {
      slot.classList.remove('hidden');
      if (_fuActiveAudioObjectUrl) {
        try { URL.revokeObjectURL(_fuActiveAudioObjectUrl); } catch (e) { }
      }
      _fuActiveAudioObjectUrl = URL.createObjectURL(rec.blob);
      const kb = Math.max(1, Math.round((rec.size || rec.blob.size || 0) / 1024));
      slot.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <strong style="color:#166534;font-size:12.5px;">🎙️ कॉल ऑडियो रिकॉर्डिंग (${kb} KB${rec.durationSec ? ' · ' + esc(formatCallDuration(rec.durationSec)) : ''})</strong>
          <a class="btn btn-outline-dark btn-sm" href="${_fuActiveAudioObjectUrl}" download="call-${esc(log.mobile || log.id)}.webm" style="font-size:11px;padding:3px 8px;">📥 डाउनलोड</a>
        </div>
        <audio controls src="${_fuActiveAudioObjectUrl}"></audio>
      `;
      return;
    }
    slot.classList.add('hidden');
    slot.innerHTML = '';
  }

  /** Open the Call Recording & Full Long Conversation modal when clicking नोट / विवरण. */
  function openFollowupRecordingModal(logId) {
    const log = (db.followups || []).find(f => String(f.id) === String(logId));
    if (!log) {
      showToast('कॉल रिकॉर्ड नहीं मिला।');
      return;
    }
    if (_fuActiveAudioObjectUrl) {
      try { URL.revokeObjectURL(_fuActiveAudioObjectUrl); } catch (e) { }
      _fuActiveAudioObjectUrl = '';
    }
    _fuActiveModalLogId = log.id;
    const body = $('fuRecordingModalBody');
    const modal = $('fuRecordingModal');
    if (!body || !modal) return;

    const fullText = String(log.fullTranscript || log.note || '-').trim();
    const wordCnt = fullText && fullText !== '-' ? fullText.split(/\s+/).filter(Boolean).length : 0;
    const tags = Array.isArray(log.analysisTags) && log.analysisTags.length
      ? log.analysisTags
      : analyzeCallTranscript(fullText).tags;
    const durBadge = log.callDurationSec > 0 ? `<span><strong>अवधि:</strong> ${esc(formatCallDuration(log.callDurationSec))}</span>` : '';

    body.innerHTML = `
      <div class="fu-rec-meta-bar">
        <span><strong>पार्टी:</strong> ${esc(log.memberName || '-')}</span>
        <span><strong>मोबाइल:</strong> ${esc(log.mobile || '-')}</span>
        <span><strong>दिनांक/समय:</strong> ${esc(fmtDateIN(log.date))}${log.time ? ' ' + esc(log.time) : ''}</span>
        <span><strong>प्रकार:</strong> ${esc(log.type || 'Call')}</span>
        ${log.outcome ? `<span><strong>स्टेटस:</strong> ${esc(log.outcome)}</span>` : ''}
        ${durBadge}
        ${log.createdBy ? `<span><strong>द्वारा:</strong> ${esc(log.createdBy)}</span>` : ''}
      </div>

      <div class="fu-rec-summary-card">
        <div class="fu-rec-summary-title">
          <span>✨ फाइनल रिजल्ट / एनालिसिस सारांश</span>
          ${tags.map(t => `<span class="fu-rec-tag">${esc(t)}</span>`).join('')}
        </div>
        <div style="font-size:13px;font-weight:700;color:#0f172a;">${esc(log.note || '-')}</div>
      </div>

      <div id="fuRecAudioSlot" class="fu-rec-audio-card hidden"></div>

      <div class="fu-rec-transcript-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="font-size:12.5px;color:#1e3a8a;">📝 पूरी लंबी बातचीत (टेक्स्ट रिकॉर्डिंग)</strong>
          <span class="muted-note" style="font-size:11px;">${wordCnt} शब्द · ${fullText.length} अक्षर</span>
        </div>
        <div id="fuRecFullTextBox" class="fu-rec-transcript-box">${esc(fullText)}</div>
      </div>
    `;

    modal.classList.remove('hidden');
    hydrateFuRecordingModalAudio(log);
  }

  /** Load a followup entry into the edit form cleanly, navigating if needed. */
  function loadFollowupLogIntoEditForm(fid) {
    const log = (db.followups || []).find(f => String(f.id) === String(fid));
    if (!log) return;
    const mk = String(log.memberKey || String(log.mobile || '').replace(/\D/g, '').slice(-10) || '');
    if (currentView !== 'r-followup' || (mk && selectedFollowupMemberKey !== mk)) {
      if (mk) selectedFollowupMemberKey = mk;
      navigateTo('r-followup');
    }
    if ($('fuEditLogId')) $('fuEditLogId').value = log.id;
    if ($('fuTypeSelect')) $('fuTypeSelect').value = log.type || 'Call';
    if ($('fuOutcomeInput')) $('fuOutcomeInput').value = log.outcome || '';
    if ($('fuNoteInput')) {
      $('fuNoteInput').value = log.fullTranscript || log.note || '';
      $('fuNoteInput').focus();
    }
    if ($('fuSubmitBtn')) $('fuSubmitBtn').textContent = '💾 अपडेट करें';
    $('fuEditCancelBtn')?.classList.remove('hidden');
  }

  function renderFollowupReportView() {
    stopFollowupVoiceDictation(true);
    if (_cloudFs && !_cloudFullPublicColsLoaded && !_cloudQuotaExhausted && !_repAutoPullAttempted) {
      _repAutoPullAttempted = true;
      pullFromFirestore(false, true);
    }
    const groups = getMemberActivityGroups();

    const srcSel = $('followupSourceFilter');
    if (srcSel) {
      const prevSrc = srcSel.value || 'all';
      const srcMaster = getPartySourcesMasterList(db);
      const wsOpts = sortedWorkshops(db.workshops).map(w => {
        const cnt = groups.filter(g => g.workshopIds.includes(w.id)).length;
        return `<option value="ws:${esc(w.id)}">${esc(w.id)} · ${esc(w.city || '')} (${cnt})</option>`;
      });
      const directCnt = groups.filter(g => g.workshopIds.includes('Direct')).length;
      if (directCnt > 0) wsOpts.push(`<option value="ws:Direct">Direct रजिस्ट्रेशन (${directCnt})</option>`);
      const srcOpts = srcMaster.map(s => {
        const cnt = groups.filter(g => String(g.dataSource || '').toLowerCase() === String(s).toLowerCase()).length;
        return `<option value="src:${esc(s)}">${esc(s)} (${cnt})</option>`;
      });
      srcSel.innerHTML =
        `<option value="all">All Data (${groups.length})</option>` +
        (wsOpts.length ? `<optgroup label="वर्कशॉप बैच (WS)">${wsOpts.join('')}</optgroup>` : '') +
        `<optgroup label="पार्टी डेटा सोर्स (संघ / WhatsApp / अन्य)">${srcOpts.join('')}</optgroup>`;
      if (Array.from(srcSel.options).some(o => o.value === prevSrc)) srcSel.value = prevSrc;
    }

    const attSel = $('followupAttFilter');
    if (attSel) {
      const prevAtt = attSel.value || 'all';
      const presentCnt = groups.filter(g => g.attendedCount > 0).length;
      const absentCnt = groups.length - presentCnt;
      attSel.innerHTML =
        `<option value="all">उपस्थित/अनुपस्थित (सभी · ${groups.length})</option>` +
        `<option value="present">✔ उपस्थित (${presentCnt})</option>` +
        `<option value="absent">✖ अनुपस्थित / अन्य (${absentCnt})</option>`;
      if (Array.from(attSel.options).some(o => o.value === prevAtt)) attSel.value = prevAtt;
    }

    const regSel = $('followupRegularFilter');
    if (regSel) {
      const prevReg = regSel.value || 'all';
      const regCnt = groups.filter(g => g.customerCategory === 'regular').length;
      const irrCnt = groups.filter(g => g.customerCategory === 'irregular').length;
      const unkCnt = groups.filter(g => g.customerCategory === 'unknown').length;
      regSel.innerHTML =
        `<option value="all">⭐ CLIENT TYPE (${groups.length})</option>` +
        `<option value="regular">⭐ अंश लैब रेगुलर क्लाइंट (${regCnt})</option>` +
        `<option value="irregular">🔄 In-Regular Client (${irrCnt})</option>` +
        `<option value="unknown">❓ Unknown Client (${unkCnt})</option>`;
      if (Array.from(regSel.options).some(o => o.value === prevReg)) regSel.value = prevReg;
    }

    const q = ($('followupSearchInput')?.value || '').trim().toLowerCase();
    const lf = $('followupListFilter')?.value || 'all';
    const sf = $('followupSourceFilter')?.value || 'all';
    const attF = $('followupAttFilter')?.value || 'all';
    const regF = $('followupRegularFilter')?.value || 'all';
    const filtered = groups.filter(g => {
      if (lf === 'pending_buy' && g.isPurchased) return false;
      if (lf === 'pending_install' && !(g.isPurchased && !g.isInstalled)) return false;
      if (lf === 'has_logs' && g.logs.length === 0) return false;
      if (lf === 'purchased' && !g.isPurchased) return false;
      if (attF === 'present' && !(g.attendedCount > 0)) return false;
      if (attF === 'absent' && g.attendedCount > 0) return false;
      if (regF === 'regular' && g.customerCategory !== 'regular') return false;
      if (regF === 'irregular' && g.customerCategory !== 'irregular') return false;
      if (regF === 'unknown' && g.customerCategory !== 'unknown') return false;
      if (sf.startsWith('ws:')) {
        const wid = sf.slice(3);
        if (!g.workshopIds.includes(wid)) return false;
      } else if (sf.startsWith('src:')) {
        const sVal = sf.slice(4).toLowerCase();
        if (String(g.dataSource || '').toLowerCase() !== sVal) return false;
      }
      if (q) {
        const hay = [g.name, g.mobile, g.studio, g.city, g.state, g.businessType, g.address, g.dataSource, g.sourceDetail].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const navList = filtered.length ? filtered : groups;
    const rawLim = $('followupLimitSelect')?.value || '10';
    const fuPager = paginateReportRows(filtered, rawLim, followupRepPage);
    followupRepPage = fuPager.page;
    const shownRows = fuPager.shown;
    if ($('followupDirCountBadge')) {
      $('followupDirCountBadge').textContent = formatPagedCountLabel(fuPager);
    }
    renderListPagerBar($('followupPagerBar'), 'followup', fuPager);

    let activeGroup = navList.find(g => g.memberKey === selectedFollowupMemberKey)
      || groups.find(g => g.memberKey === selectedFollowupMemberKey)
      || navList[0]
      || null;
    if (activeGroup) selectedFollowupMemberKey = activeGroup.memberKey;

    const activeIdx = activeGroup ? navList.findIndex(g => g.memberKey === activeGroup.memberKey) : -1;
    const prevKey = activeIdx > 0 ? navList[activeIdx - 1].memberKey : '';
    const nextKey = (activeIdx >= 0 && activeIdx < navList.length - 1) ? navList[activeIdx + 1].memberKey : '';

    const detailWrap = $('followupDetailPanel');
    const localFuTotal = (db.followups || []).length;
    const fuCloudNoticeHtml = (_cloudLastColError && /followups|permission|members|waTemplates/i.test(_cloudLastColError))
      ? `<div class="rule-alert-note mb-8" style="background:#fef3c7;border-color:#f59e0b;color:#92400e;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
          <span>⚠️ <strong>Cloud Sync ब्लॉक है (<code>${esc(_cloudLastColError)}</code>):</strong> अभी इस ब्राउज़र में <strong>${localFuTotal} कॉल लॉग</strong> लोकल में सुरक्षित हैं। सभी स्टाफ में सिंक के लिए Firebase Console में अपडेटेड <code>firestore.rules</code> पब्लिश करें।</span>
          <button type="button" class="btn btn-sm btn-outline-dark" data-download-fu-backup="1">💾 कॉल लॉग बैकअप डाउनलोड (${localFuTotal})</button>
        </div>`
      : '';
    if (detailWrap) {
      if (!activeGroup) {
        detailWrap.innerHTML = fuCloudNoticeHtml + '<div class="card"><p class="muted-note">कोई मेंबर उपलब्ध नहीं है।</p></div>';
      } else {
        const g = activeGroup;
        const textTpls = (db.waTextTemplates || []).filter(t => t && !t.deleted);
        const mediaTpls = (db.waMediaTemplates || []).filter(m => m && !m.deleted);
        const defaultGreeting = getDefaultFuWaGreeting(g);
        let curDraftText = '';
        if (Object.prototype.hasOwnProperty.call(_fuWaDraftTextByMember, g.memberKey)) {
          curDraftText = _fuWaDraftTextByMember[g.memberKey];
        } else if (activeFuWaTextTplId) {
          const tplRaw = (textTpls.find(t => t.id === activeFuWaTextTplId) || {}).text || '';
          const tplFilled = applyWaPlaceholders(tplRaw, g);
          curDraftText = /(?:^\s*(?:dear|hello|hi)\b|^\s*(?:नमस्ते|नमस्कार)(?=\s|,|।|$))/i.test(tplFilled)
            ? tplFilled
            : (defaultGreeting + tplFilled);
        } else {
          curDraftText = defaultGreeting;
        }
        const activeMedia = getActiveFuSelectedMedia();
        warmFuMediaPngBlob(activeMedia);
        const latestLogHtml = g.latestLog
          ? (() => {
            const ll = g.latestLog;
            const fullTxt = String(ll.fullTranscript || ll.note || '-').trim();
            return `
              <div class="fu-last-resp-meta">
                <span><strong>${esc(fmtDateIN(ll.date))}${ll.time ? ' ' + esc(ll.time) : ''}</strong></span>
                <span class="pg-src-pill" style="background:#dbeafe;color:#1e40af;">${esc(ll.type || 'Call')}</span>
                ${ll.outcome ? `<span class="pg-src-pill" style="background:#dcfce7;color:#166534;">${esc(ll.outcome)}</span>` : ''}
                ${ll.createdBy ? `<span class="muted-note">द्वारा: ${esc(ll.createdBy)}</span>` : ''}
              </div>
              <div style="font-weight:700;color:#0f172a;white-space:pre-wrap;word-break:break-word;">${esc(fullTxt)}</div>
            `;
          })()
          : '<div class="muted-note">इस मेंबर का अभी तक कोई अंतिम जवाब दर्ज नहीं है।</div>';

        detailWrap.innerHTML = fuCloudNoticeHtml + `
            <div class="fu-shell-card">
              <div class="fu-main-split-grid">
                <div class="fu-left-col">
                  <div class="fu-head-banner">
                    <div class="fu-banner-top">
                      <button type="button" class="fu-nav-arrow-btn" data-select-fu-member="${esc(prevKey)}" ${!prevKey ? 'disabled' : ''} title="पिछले क्लाइंट पर जाएं">◀ पिछला</button>
                      <div class="fu-head-center">
                        <div style="font-size:17px;font-weight:900;color:#0f172a;line-height:1.22;">
                          ${esc(g.name)}${g.studio ? ` — <span style="color:#113b94;">${esc(g.studio)}</span>` : ''}${g.regs.length > 1 ? ` <span class="badge badge-blue" style="font-size:10.5px;vertical-align:middle;">🔁 Repeat (${g.regs.length}x)</span>` : ''}
                          ${activeIdx >= 0 ? `<span class="muted-note" style="font-size:11.5px;margin-left:4px;">(${activeIdx + 1} / ${navList.length})</span>` : ''}
                        </div>
                        <div style="font-size:13px;color:#1e293b;font-weight:800;margin-top:2px;line-height:1.3;">
                          📱 <span>${esc(g.mobile || '-')}</span>
                          ${g.businessType ? ` · <span style="color:#113b94;">💼 ${esc(g.businessType)}</span>` : ''}
                        </div>
                        <div style="font-size:12px;color:#334155;font-weight:700;margin-top:1px;">
                          📍 ${esc(g.address ? g.address + ', ' : '')}${esc(g.city)}${g.state ? ' (' + esc(g.state) + ')' : ''}
                        </div>
                      </div>
                      <button type="button" class="fu-nav-arrow-btn" data-select-fu-member="${esc(nextKey)}" ${!nextKey ? 'disabled' : ''} title="अगले क्लाइंट पर जाएं">अगला ▶</button>
                    </div>
                    <div class="fu-party-edit-bar">
                      <button type="button" class="fu-party-action-btn is-edit" data-fu-edit-party="${esc(g.memberKey)}" title="पार्टी मास्टर खोलकर मोबाइल/पता/व्यवसाय एडिट करें">EDIT PARTY</button>
                    </div>
                  </div>

                  <div class="fu-panel-box fu-wa-panel">
                    <div class="fu-wa-tpl-bar">
                      <select id="fuWaTextTplSelect" data-fu-text-tpl="${esc(g.memberKey)}" title="WhatsApp मास्टर से टेक्स्ट मैसेज चुनें">
                        <option value="">📝 टेक्स्ट मास्टर चुनें (${textTpls.length})</option>
                        ${textTpls.map(t => `<option value="${esc(t.id)}"${activeFuWaTextTplId === t.id ? ' selected' : ''}>[${esc(t.code || 'MSG')}] ${esc(t.title)}</option>`).join('')}
                      </select>
                      <select id="fuWaMediaTplSelect" data-fu-media-tpl="${esc(g.memberKey)}" title="WhatsApp मास्टर से इमेज / फ़ाइल चुनें">
                        <option value="">🖼️ फ़ाइल मास्टर चुनें (${mediaTpls.length})</option>
                        ${mediaTpls.map(m => `<option value="${esc(m.id)}"${activeFuWaMediaTplId === m.id ? ' selected' : ''}>[${esc(m.code || 'FILE')}] ${esc(m.title)}</option>`).join('')}
                      </select>
                    </div>
                    <div class="fu-wa-compose-row">
                      <button type="button" id="fuWaSendBtn" class="fu-wa-send-big-btn" data-fu-send-wa="${esc(g.memberKey)}" title="WhatsApp पर मैसेज और चुनी हुई इमेज भेजें">💬 WHATSAPP<br>TEXT<br><span style="font-size:10px;opacity:0.9;">भेजें ▶</span></button>
                      <textarea id="fuWaMsgInput" class="fu-wa-msg-box" data-fu-wa-msg="${esc(g.memberKey)}" placeholder="यहाँ WhatsApp टेक्स्ट लिखें या ऊपर मास्टर से चुनें (चुनने के बाद बदलाव भी कर सकते हैं)...">${esc(curDraftText)}</textarea>
                    </div>
                    <div class="fu-wa-attach-row">
                      <label class="fu-wa-file-label" title="कंप्यूटर या मोबाइल से अलग इमेज/PDF/MP4 चुनें">
                        <span>📎 Attach Image</span>
                        <input type="file" id="fuWaLocalFileInput" accept="image/*,.pdf,.mp4" hidden />
                      </label>
                      <div id="fuWaSelectedMediaPreview" style="flex:1;min-width:150px;">
                        ${renderFuSelectedMediaPreviewHtml(activeMedia)}
                      </div>
                    </div>
                  </div>
                </div>

                <div class="fu-right-col">
                  <div class="fu-panel-box fu-call-panel">
                    <form id="followupAddForm" style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 8px;margin-bottom:6px;">
                      <input type="hidden" id="fuEditLogId" value="" />
                      <input type="hidden" id="fuTargetKey" value="${esc(g.memberKey)}" />
                      <input type="hidden" id="fuTargetMobile" value="${esc(g.mobile)}" />
                      <input type="hidden" id="fuTargetName" value="${esc(g.name)}" />
                      <div class="fu-call-inline-row">
                        <select id="fuTypeSelect" required>
                          <option value="Call">📞 फोन कॉल</option>
                          <option value="WhatsApp">💬 WhatsApp</option>
                          <option value="Demo">💻 डेमो</option>
                          <option value="Install">🛠️ इंस्टॉल</option>
                          <option value="Recovery">💰 रिकवरी</option>
                        </select>
                        <input type="text" id="fuNoteInput" required placeholder="📞 कॉल या 🎤 बोलें दबाकर बात लिखें, या टाइप करें..." />
                        <select id="fuVoiceLang" title="बोलकर लिखने की भाषा चुनें">
                          <option value="hi-IN" ${_fuVoiceLangPref === 'hi-IN' ? 'selected' : ''}>🇮🇳 हिंदी</option>
                          <option value="en-IN" ${_fuVoiceLangPref === 'en-IN' ? 'selected' : ''}>🇬🇧 English</option>
                        </select>
                        <button type="button" id="fuVoiceMicBtn" class="fu-voice-btn" data-fu-voice-btn="1" title="पार्टी को मोबाइल कॉल लगाएं और अपनी एक साइड की बात टेक्स्ट में सेव करें">📞 कॉल</button>
                        <button type="button" id="fuSpeakBtn" class="fu-speak-btn" data-fu-speak-btn="1" title="बिना कॉल किए माइक से बोलकर टेक्स्ट लिखें">🎤 बोलें</button>
                        <button id="fuSubmitBtn" type="submit" class="btn btn-primary btn-sm">💾 सेव करें</button>
                        <button id="fuEditCancelBtn" type="button" class="btn btn-outline-dark btn-sm hidden" data-cancel-edit-followup="1">✕ रद्द</button>
                      </div>
                      <div id="fuCallCaptureStatus" class="fu-call-capture-status hidden"></div>
                    </form>

                    <div class="fu-inner-scroll">
                      ${g.logs.length
            ? `<table class="party-grid-table fu-call-log-table">
                            <thead><tr><th>दिनांक व समय</th><th>प्रकार</th><th>फाइनल रिजल्ट / स्टेटस</th><th>नोट / एनालिसिस सारांश (क्लिक करें)</th><th style="text-align:center;">एक्शन</th></tr></thead>
                            <tbody>
                              ${g.logs.map(log => {
                                const hasLongDetail = Boolean((log.fullTranscript && log.fullTranscript !== log.note) || (log.note && log.note.length > 50));
                                const durChip = log.callDurationSec > 0 ? ` · ${esc(formatCallDuration(log.callDurationSec))}` : '';
                                return `<tr>
                                <td><strong>${esc(fmtDateIN(log.date))}</strong>${log.time ? ` <span style="color:#64748b;">${esc(log.time)}</span>` : ''}</td>
                                <td><span class="pg-src-pill" style="background:#dbeafe;color:#1e40af;">${esc(log.type || 'Call')}${durChip}</span></td>
                                <td style="font-weight:700;">${esc(log.outcome || '-')}</td>
                                <td class="fu-log-note">
                                  <button type="button" class="fu-log-note-btn" data-view-fu-recording="${esc(log.id)}" title="क्लिक करके पूरी लंबी बातचीत देखें">
                                    <span class="fu-log-summary-txt">${esc(log.note || '-')}</span>
                                    ${hasLongDetail ? '<span class="fu-rec-chip">📄 पूरी बात</span>' : ''}
                                  </button>
                                </td>
                                <td class="pg-center">
                                  <button type="button" class="pg-act-btn" data-edit-followup="${esc(log.id)}" title="एडिट करें">✎</button>
                                  <button type="button" class="pg-act-btn" data-del-followup="${esc(log.id)}" title="हटाएं" style="color:#dc2626;">🗑</button>
                                </td>
                              </tr>`;
                              }).join('')}
                            </tbody>
                          </table>`
            : '<p class="muted-note" style="margin:6px 0;padding:4px 8px;">इस मेंबर का अभी तक कोई फॉलोअप कॉल दर्ज नहीं हुआ है। ऊपर फॉर्म से पहला फॉलोअप जोड़ें।</p>'}
                    </div>
                  </div>

                  <div class="fu-last-resp-panel">
                    <div class="fu-last-resp-badge-title">अंतिम जवाब</div>
                    <div id="fuLastResponseBox" class="fu-last-resp-body">${latestLogHtml}</div>
                  </div>
                </div>
              </div>
            </div>
          `;
      }
    }

    const dirWrap = $('followupDirectoryWrap');
    if (dirWrap) {
      if (!filtered.length) {
        dirWrap.innerHTML = '<p class="muted-note" style="padding:10px;">चयनित खोज में कोई मेंबर नहीं मिला।</p>';
        return;
      }
      dirWrap.innerHTML = `
              <table class="party-grid-table">
                <thead>
                  <tr>
                    <th class="pg-sr">#</th>
                    <th>मेंबर / स्टूडियो</th>
                    <th>मोबाइल व शहर</th>
                    <th style="text-align:center;">Att.</th>
                    <th class="pg-th-stack">AI POWER<br>PURCHASE</th>
                    <th class="pg-th-stack">अंश लैब<br>रेगुलर क्लाइंट</th>
                    <th>डेटा सोर्स</th>
                    <th style="text-align:center;">कॉल्स</th>
                    <th class="pg-th-stack">WhatsApp<br>मैसेज</th>
                    <th>अंतिम जवाब</th>
                    <th style="text-align:center;">एक्शन</th>
                  </tr>
                </thead>
                <tbody>
                  ${shownRows.map((g, idx) => {
        const isActive = activeGroup && activeGroup.memberKey === g.memberKey;
        const showDet = g.sourceDetail && g.sourceDetail.toLowerCase() !== g.sourceLabel.toLowerCase();
        return `<tr data-select-fu-member="${esc(g.memberKey)}" class="${isActive ? 'is-selected-row' : ''}" style="cursor:pointer;">
                      <td class="pg-sr">${fuPager.startIdx + idx + 1}</td>
                      <td class="pg-clip" title="${esc(g.name)}${g.studio ? ' — ' + esc(g.studio) : ''}"><strong>${esc(g.name)}</strong>${g.studio ? ` <span class="muted-note" style="font-size:10.5px;">(${esc(g.studio)})</span>` : ''}</td>
                      <td><strong>${esc(g.mobile || '-')}</strong> <span style="font-size:10.5px;color:#dc2626;">${esc(g.city)}</span></td>
                      <td class="pg-center">${buildRegAttendanceCellHtml(g.primaryAttReg)}</td>
                      <td class="pg-center">${buildAiPurchaseToggleBtnHtml(g.primaryPurchReg, g.isPurchased)}</td>
                      <td class="pg-center">${buildRegularClientToggleBtnHtml(g.memberKey, g.isRegularClient)}</td>
                      <td title="${esc(g.sourceLabel)}${showDet ? ' — ' + esc(g.sourceDetail) : ''}"><span class="pg-src-pill" style="${g.sourceStyle}">${esc(g.sourceShort)}</span>${showDet ? ` <strong>${esc(g.sourceDetail)}</strong>` : ''}</td>
                      <td class="pg-center"><span class="fu-dir-cnt-pill">${g.callCount}</span></td>
                      <td class="pg-center"><span class="fu-dir-cnt-pill${g.waCount > 0 ? ' is-wa' : ''}">${g.waCount}</span></td>
                      <td class="pg-addr" title="${g.latestLog ? esc((g.latestLog.outcome ? g.latestLog.outcome + ' — ' : '') + g.latestLog.note) : ''}">${g.latestLog ? `<strong>${esc(fmtDateIN(g.latestLog.date))}</strong> ${g.latestLog.outcome ? esc(g.latestLog.outcome) + ' · ' : ''}${esc(g.latestLog.note)}` : '<span class="muted-note">-</span>'}</td>
                      <td class="pg-center"><button type="button" class="pg-act-btn" data-select-fu-member="${esc(g.memberKey)}">चुनें / कॉल</button></td>
                    </tr>`;
      }).join('')}
                </tbody>
              </table>
        `;
    }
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
      <div class="table-scroll report-table-scroll">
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
      </div>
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
    const totalCollected = db.registrations
      .filter(r => r.purchased)
      .reduce((s, r) => s + (r.paidAmount !== undefined ? Number(r.paidAmount) : Number(r.finalAmount) || 0), 0);
    const totalInstallmentDue = db.registrations
      .filter(r => r.purchased)
      .reduce((s, r) => s + (Number(r.balanceAmount) || 0), 0);

    const today = getTodayIsoLocal();
    const instRows = [];
    (db.registrations || []).forEach(r => {
      (r.installmentSchedule || []).forEach((inst, idx) => {
        instRows.push({ r, inst, idx, overdue: !inst.paid && String(inst.dueDate || '') < today });
      });
    });

    wrap.innerHTML = `
      <div class="kpi-grid mb-12">
        <div class="kpi-box blue"><div class="kpi-num">${fmtMoney(grossSales)}</div><div class="kpi-lbl">कुल सॉफ्टवेयर बिक्री</div></div>
        <div class="kpi-box green"><div class="kpi-num">${fmtMoney(totalCollected)}</div><div class="kpi-lbl">प्राप्त नकद / UPI राशि</div></div>
        <div class="kpi-box red"><div class="kpi-num">${fmtMoney(totalInstallmentDue)}</div><div class="kpi-lbl">इंस्टॉलमेंट बकाया (EMI Due)</div></div>
        <div class="kpi-box red"><div class="kpi-num">${fmtMoney(totalWsExp)}</div><div class="kpi-lbl">कुल वर्कशॉप खर्च</div></div>
        <div class="kpi-box red"><div class="kpi-num">${fmtMoney(totalComm + totalStaffPay)}</div><div class="kpi-lbl">डीलर कमीशन + स्टाफ भुगतान</div></div>
        <div class="kpi-box ${netProfit >= 0 ? 'green' : 'red'}"><div class="kpi-num">${fmtMoney(netProfit)}</div><div class="kpi-lbl">शुद्ध लाभ (Net Profit)</div></div>
      </div>
      <div class="report-scroll-body">
        <h4 class="mt-4">प्रमोटर्स के बीच शुद्ध लाभ बंटवारा</h4>
        <table class="data-table">
          <thead><tr><th>प्रमोटर</th><th>हिस्सा (%)</th><th>बनता लाभ</th></tr></thead>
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
        <h4 class="mt-16">📅 सॉफ्टवेयर इंस्टॉलमेंट एवं ड्यू शेड्यूल रिपोर्ट</h4>
        ${instRows.length
        ? `<table class="data-table"><thead><tr><th>क्लाइंट</th><th>किस्त</th><th>ड्यू दिनांक</th><th>राशि</th><th>स्थिति / ऑटो-लॉक अलर्ट</th></tr></thead><tbody>
            ${instRows
          .map(
            x => `<tr>
                  <td><strong>${esc(x.r.name)}</strong> (${esc(x.r.mobile)})</td>
                  <td>${esc(x.inst.label)} INSTALMENT</td>
                  <td>${esc(fmtDateIN(x.inst.dueDate))}</td>
                  <td><strong>${fmtMoney(x.inst.amount)}</strong></td>
                  <td>${x.inst.paid ? `<span class="badge badge-green">✔ जमा (${esc(fmtDateIN(x.inst.paidDate))})</span>` : x.overdue ? '<span class="badge badge-red">🔒 ड्यू समाप्त — सॉफ्टवेयर ऑटो बंद जोखिम</span>' : '<span class="badge badge-amber">⏳ देय बाकी</span>'}</td>
                </tr>`
          )
          .join('')}
          </tbody></table>`
        : '<p class="muted-note">अभी कोई इंस्टॉलमेंट शेड्यूल सक्रिय नहीं है।</p>'
      }
      </div>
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
      <div class="table-scroll report-table-scroll">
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
      </div>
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
        (r.userId || '').toLowerCase().includes(q) ||
        (r.workshopId || '').toLowerCase().includes(q) ||
        (r.address || '').toLowerCase().includes(q)
      );
    });

    wrap.innerHTML = list.length
      ? `<table class="data-table"><thead><tr><th>क्लाइंट नाम</th><th>रजिस्ट्रेशन दि.</th><th>शहर / वर्कशॉप</th><th>User ID</th><th>4-अंक PIN</th><th>ईमेल</th><th>WhatsApp शेयर</th></tr></thead><tbody>
          ${list
        .map(r => {
          const msg = encodeURIComponent(
            `नमस्ते ${r.name} जी, AI POWER ALBUM पोर्टल लॉगिन विवरण:\nUser ID: ${r.userId}\n4-Digit PIN: ${r.pin}`
          );
          const regDtIso = r.regDate || (r.createdAt || '').slice(0, 10);
          return `<tr>
                <td><strong>${esc(r.name)}</strong><br><span class="muted-note">${esc(r.clientCity || '')}</span>${r.address && r.address !== r.clientCity ? `<br><span class="muted-note">${esc(r.address)}</span>` : ''}</td>
                <td>${esc(fmtDateIN(regDtIso) || '-')}</td>
                <td><span class="badge badge-blue">${esc(r.workshopId || 'WS')}</span> ${esc(r.city)}<br><span class="muted-note">${esc(fmtDateIN(r.date))}</span></td>
                <td><code>${esc(r.userId)}</code></td>
                <td><code>${esc(r.pin)}</code></td>
                <td>${esc(r.email || 'दर्ज नहीं')}</td>
                <td>${r.mobile ? `<a class="btn btn-sm btn-green" target="_blank" rel="noopener" href="https://wa.me/91${esc(r.mobile)}?text=${msg}">WhatsApp भेजें</a>` : '<span class="muted-note">मोबाइल नहीं</span>'}</td>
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

    if (!session || session.authSource === 'user_master' || (session.role !== 'End User' && session.role !== 'Dealer')) {
      if (notLogged) {
        if (session) {
          const rLbl = formatUserMasterRoleLabel(session.adminRoleLabel || session.role);
          notLogged.innerHTML = `
            <h4 style="margin:0 0 8px;color:#113b94;">👤 लॉगिन सक्रिय है</h4>
            <p style="margin:0 0 6px;"><strong>नाम:</strong> ${esc(session.name || session.userId || '')}</p>
            <p style="margin:0 0 6px;"><strong>User ID:</strong> <code>${esc(session.userId || '')}</code></p>
            <p style="margin:0 0 12px;"><strong>रोल:</strong> <span class="badge badge-blue">${esc(rLbl)}</span></p>
            <button id="portalCardLogoutBtn" class="btn btn-outline-dark" type="button">🚪 लॉगआउट करें</button>
          `;
          $('portalCardLogoutBtn')?.addEventListener('click', () => $('sidebarBottomLogoutBtn')?.click());
        } else {
          notLogged.innerHTML = `
            <p class="muted-text">अपना पास, उपस्थिति, कमीशन या पासवर्ड बदलने के लिए पहले लॉगिन करें।</p>
            <button class="btn btn-primary" data-jump="login" type="button">🔐 लॉगिन पेज पर जाएं</button>
          `;
        }
      }
      notLogged?.classList.remove('hidden');
      euView?.classList.add('hidden');
      dlrView?.classList.add('hidden');
      return;
    }

    notLogged?.classList.add('hidden');
    if (session.role === 'End User') {
      euView?.classList.remove('hidden');
      dlrView?.classList.add('hidden');
      const reg = db.registrations.find(r => r.id === session.id || r.mobile === session.mobile)
        || (db.members || []).find(m => m.id === session.id || m.mobile === session.mobile);
      if (!reg) return;
      const myMob = String(reg.mobile || session.mobile || '').trim();
      if ($('euWelcomeName')) $('euWelcomeName').textContent = 'नमस्ते, ' + reg.name;
      if ($('euUserIdLabel')) $('euUserIdLabel').textContent = reg.userId || myMob;
      if ($('euPinLabel')) $('euPinLabel').textContent = reg.pin;

      if ($('euProfEmail')) $('euProfEmail').value = reg.email || '';
      if ($('euProfStudio')) $('euProfStudio').value = reg.studio || '';
      if ($('euProfCity')) $('euProfCity').value = reg.clientCity || reg.city || '';
      if ($('euProfAddress')) $('euProfAddress').value = reg.address || '';
      if ($('euProfState')) {
        const st = String(reg.state || extractStateFromRecord(reg, null)).toUpperCase();
        $('euProfState').value = Array.from($('euProfState').options).some(o => o.value === st) ? st : '';
      }

      if ($('euBookingsList')) {
        const allMyRegs = (db.registrations || []).filter(r => String(r.mobile || '').trim() === myMob);
        const myPendingTbs = (db.tokenBookings || []).filter(b => String(b.mobile || '').trim() === myMob && b.status === 'Pending Approval');
        const pendHtml = myPendingTbs.length
          ? myPendingTbs.map(b => `<div class="bn-alert-absent mb-10" style="background:#fffbeb;border-color:#f59e0b;color:#92400e;">⏳ <strong>बुकिंग वेरिफिकेशन बाकी (${esc(b.id)}):</strong> ${fmtMoney(b.tokenAmount)} (${esc(b.payMode)} · UTR: <code>${esc(b.utrNo || '-')}</code>) — एडमिन जांच के बाद लाइसेंस की जारी होगी।</div>`).join('')
          : '';
        if (!allMyRegs.length) {
          $('euBookingsList').innerHTML = pendHtml + `
              <div class="epass-card">
                <p><strong>मेंबर प्रोफ़ाइल:</strong> ${esc(reg.name)}${reg.studio ? ' (' + esc(reg.studio) + ')' : ''}</p>
                <p><strong>शहर / स्टेट:</strong> ${esc(reg.clientCity || '-')}${reg.state ? ' (' + esc(reg.state) + ')' : ''}</p>
                <p class="muted-note">अभी किसी वर्कशॉप में बुकिंग दर्ज नहीं है — "ऑनलाइन रजिस्ट्रेशन" से नया बैच चुन सकते हैं।</p>
              </div>
            `;
        } else {
          $('euBookingsList').innerHTML = pendHtml + allMyRegs.map(cur => {
            const ws = getWorkshopById(cur.workshopId);
            const insts = cur.installmentSchedule || [];
            const paidTotal = cur.paidAmount !== undefined ? Number(cur.paidAmount) : (cur.purchased ? Number(cur.finalAmount) : 0);
            const balTotal = cur.balanceAmount !== undefined ? Number(cur.balanceAmount) : 0;
            const nextDueInst = insts.find(i => !i.paid);
            const instHtml = cur.purchased
              ? `<div class="bn-important-notice mt-10" style="text-align:left;">
                    <div style="margin-bottom:4px;"><strong>🔑 लाइसेंस की:</strong> <code>${esc(cur.licenseKey || 'Pending')}</code></div>
                    <strong style="color:${balTotal > 0 ? '#dc2626' : '#15803d'};">💳 भुगतान विवरण (कुल: ${fmtMoney(cur.finalAmount)} | जमा: ${fmtMoney(paidTotal)} | बकाया: ${fmtMoney(balTotal)})</strong>
                    ${nextDueInst ? `<div style="margin-top:4px;background:#fef2f2;padding:4px 8px;border-radius:4px;color:#b91c1c;font-weight:800;">⏰ अगली देय किस्त: ${esc(nextDueInst.label)} (${fmtMoney(nextDueInst.amount)}) — अंतिम तिथि: ${esc(fmtDateIN(nextDueInst.dueDate))}</div>` : ''}
                    ${insts.length ? `<div class="bn-due-lines mt-8">${insts.map(i => `<div class="bn-due-item" style="color:${i.paid ? '#15803d' : '#dc2626'};"><span>${esc(i.label)} INSTALMENT (${esc(fmtDateIN(i.dueDate))})</span><span>${fmtMoney(i.amount)} ${i.paid ? '✔ जमा' : '⏳ देय'}</span></div>`).join('')}</div>` : ''}
                    ${balTotal > 0 ? `<div class="muted-note" style="margin-top:6px;color:#991b1b;font-weight:700;">⚠️ तय समय में भुगतान न होने पर सॉफ्टवेयर स्वतः बंद हो जाएगा और भुगतान के बाद पुनः चालू हो जाएगा।</div>` : ''}
                  </div>`
              : '';
            return `
              <div class="epass-card mb-10">
                <p><strong>कार्यक्रम:</strong> ${esc(ws ? ws.title : cur.city)} (${esc(modeHindi(ws || cur))})</p>
                <p><strong>दिनांक व समय:</strong> ${esc(fmtDateIN(cur.date))} · ${esc(cur.time)}</p>
                <p><strong>स्थान:</strong> ${esc(ws ? ws.venue : cur.city)}</p>
                <p><strong>स्थिति:</strong> ${statusBadge(cur)}</p>
                <div class="mt-8 table-actions">
                  <button type="button" class="btn btn-sm btn-primary" data-open-pass="${esc(cur.id)}">🎫 ई-पास खोलें / प्रिंट करें</button>
                  ${cur.purchased ? `<button type="button" class="btn btn-sm btn-success" data-download-receipt="${esc(cur.id)}">🧾 पेमेंट रसीद प्रिंट करें</button>` : ''}
                </div>
                ${instHtml}
              </div>`;
          }).join('');
        }
      }

      const tkWrap = $('euMyHelpTicketsWrap');
      if (tkWrap) {
        const myHelps = (db.helpRequests || []).filter(h => String(h.mobile || '').trim() === myMob).slice().reverse();
        tkWrap.innerHTML = myHelps.length
          ? `<table class="data-table"><thead><tr><th>दिनांक / विषय</th><th>आपका संदेश</th><th>स्थिति व जवाब</th></tr></thead><tbody>
              ${myHelps.map(h => `<tr>
                <td><strong>${esc(fmtDateIN(String(h.createdAt).slice(0, 10)))}</strong><br><span class="badge badge-blue">${esc(h.type)}</span></td>
                <td>${esc(h.message)}</td>
                <td><span class="badge ${h.status === 'Resolved' ? 'badge-green' : 'badge-amber'}">${h.status === 'Resolved' ? '✔ सॉल्व' : '⏳ लंबित'}</span>${h.adminReply ? `<div class="muted-note" style="margin-top:4px;color:#113b94;">💬 ${esc(h.adminReply)}</div>` : ''}</td>
              </tr>`).join('')}
            </tbody></table>`
          : '<p class="muted-note">आपका अभी कोई सहायता/सुझाव टिकट दर्ज नहीं है।</p>';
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
      if ($('dlrPriceListTableWrap')) {
        const activeItems = getActiveItemsList();
        $('dlrPriceListTableWrap').innerHTML = activeItems.length
          ? `<table class="data-table"><thead><tr><th>आइटम / मॉडल</th><th>एंड यूज़र MRP</th><th>एंड यूज़र स्टैंडर्ड/लॉन्चिंग</th><th>आपका डीलर प्राइस</th><th>लागू प्रकार</th></tr></thead><tbody>
              ${activeItems.map(it => {
            const ic = getPricingCalc(it.pricing);
            const eff = getEffectiveDealerPrice(it.id, d.id);
            return `<tr>
                  <td><strong>${esc(it.name)}</strong>${it.code ? `<br><span class="muted-note">${esc(it.code)}</span>` : ''}</td>
                  <td>${ic.mrpEnabled !== false ? fmtMoney(ic.mrp) : '<span class="muted-note">बंद</span>'}</td>
                  <td>${fmtMoney(ic.afterDisc)}</td>
                  <td><strong style="font-size:15px;color:${eff.isCustom ? '#b45309' : '#15803d'};">${fmtMoney(eff.price)}</strong></td>
                  <td><span class="badge ${eff.isCustom ? 'badge-amber' : 'badge-green'}">${eff.isCustom ? '⭐ स्पेशल परफॉर्मेंस रेट' : 'कॉमन डीलर रेट'}</span>${eff.note && eff.isCustom ? `<div class="muted-note">${esc(eff.note)}</div>` : ''}</td>
                </tr>`;
          }).join('')}
            </tbody></table>`
          : '<p class="muted-note">कोई आइटम उपलब्ध नहीं है।</p>';
      }
      if ($('dlrSalesTableWrap')) {
        $('dlrSalesTableWrap').innerHTML = mySales.length
          ? `<table class="data-table"><thead><tr><th>ग्राहक / आइटम</th><th>सेल मूल्य</th><th>कमीशन</th><th>लाइसेंस</th></tr></thead><tbody>
              ${mySales
            .map(r => `<tr><td>${esc(r.name)} (${esc(r.mobile)})${r.itemName ? `<br><span class="badge badge-blue">${esc(r.itemName)}</span>` : ''}</td><td>${fmtMoney(r.finalAmount)}</td><td><strong>${fmtMoney(r.commissionAmount)}</strong></td><td><code>${esc(r.licenseKey)}</code></td></tr>`)
            .join('')}
            </tbody></table>`
          : '<p class="muted-note">आपकी कोई सेल अभी दर्ज नहीं है।</p>';
      }
    }
  }

  /* ==========================================================================
     ZERO-DEPENDENCY EXCEL (.xlsx) + CSV/JSON HEAD-WISE BACKUP & RESTORE
     ========================================================================== */
  const MiniXLSX = (function () {
    const te = new TextEncoder();
    const td = new TextDecoder('utf-8');
    const crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }

    function crc32(bytes) {
      let c = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    }

    function xmlEsc(str) {
      return String(str ?? '')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    }

    function colName(idx) {
      let n = idx + 1;
      let out = '';
      while (n > 0) {
        const rem = (n - 1) % 26;
        out = String.fromCharCode(65 + rem) + out;
        n = Math.floor((n - 1) / 26);
      }
      return out;
    }

    function colIdxFromRef(ref) {
      const m = String(ref || '').match(/^([A-Z]+)/i);
      if (!m) return -1;
      const s = m[1].toUpperCase();
      let idx = 0;
      for (let i = 0; i < s.length; i++) idx = idx * 26 + (s.charCodeAt(i) - 64);
      return idx - 1;
    }

    function sanitizeSheetNames(sheets) {
      const used = new Set();
      return sheets.map((s, i) => {
        let base = String(s.name || ('Sheet' + (i + 1))).replace(/[:\\/?*\[\]]/g, '_').trim() || ('Sheet' + (i + 1));
        if (base.length > 31) base = base.slice(0, 31);
        let name = base;
        let n = 2;
        while (used.has(name.toLowerCase())) {
          const suffix = '_' + n++;
          name = base.slice(0, 31 - suffix.length) + suffix;
        }
        used.add(name.toLowerCase());
        return Object.assign({}, s, { safeName: name });
      });
    }

    function buildWorksheetXml(headers, rows) {
      const safeHeaders = headers && headers.length ? headers : ['Value'];
      const allRows = [safeHeaders, ...(rows || [])];
      const colWidths = safeHeaders.map((h, ci) => {
        let maxLen = String(h ?? '').length;
        const cap = Math.min(allRows.length, 100);
        for (let ri = 1; ri < cap; ri++) {
          const v = allRows[ri] && allRows[ri][ci];
          const len = String(v ?? '').length;
          if (len > maxLen) maxLen = len;
        }
        return Math.max(11, Math.min(44, maxLen + 3));
      });

      const colsXml = '<cols>' + colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols>';
      const rowsXml = allRows.map((row, ri) => {
        const rNum = ri + 1;
        const styleId = ri === 0 ? '1' : '0';
        const cellsXml = safeHeaders.map((_, ci) => {
          const val = row ? row[ci] : '';
          const ref = colName(ci) + rNum;
          if (ri > 0 && typeof val === 'number' && Number.isFinite(val)) {
            return `<c r="${ref}" s="0"><v>${val}</v></c>`;
          }
          if (ri > 0 && typeof val === 'boolean') {
            return `<c r="${ref}" t="b" s="0"><v>${val ? 1 : 0}</v></c>`;
          }
          const strVal = val === null || val === undefined ? '' : String(val);
          return `<c r="${ref}" t="inlineStr" s="${styleId}"><is><t xml:space="preserve">${xmlEsc(strVal)}</t></is></c>`;
        }).join('');
        return `<row r="${rNum}">${cellsXml}</row>`;
      }).join('');

      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        colsXml + '<sheetData>' + rowsXml + '</sheetData></worksheet>';
    }

    function buildZip(entries) {
      const now = new Date();
      const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
      const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);
      const parts = [];
      const central = [];
      let offset = 0;

      entries.forEach(entry => {
        const nameBytes = te.encode(entry.name);
        const dataBytes = typeof entry.data === 'string' ? te.encode(entry.data) : entry.data;
        const crc = crc32(dataBytes);
        const len = dataBytes.length;

        const lfh = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(lfh.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
        lv.setUint16(10, dosTime, true);
        lv.setUint16(12, dosDate, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, len, true);
        lv.setUint32(22, len, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        lfh.set(nameBytes, 30);

        parts.push(lfh, dataBytes);

        const cdh = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(cdh.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, dosTime, true);
        cv.setUint16(14, dosDate, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, len, true);
        cv.setUint32(24, len, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        cdh.set(nameBytes, 46);
        central.push(cdh);

        offset += lfh.length + len;
      });

      const cdStart = offset;
      let cdSize = 0;
      central.forEach(c => { parts.push(c); cdSize += c.length; });

      const eocd = new Uint8Array(22);
      const ev = new DataView(eocd.buffer);
      ev.setUint32(0, 0x06054b50, true);
      ev.setUint16(4, 0, true);
      ev.setUint16(6, 0, true);
      ev.setUint16(8, entries.length, true);
      ev.setUint16(10, entries.length, true);
      ev.setUint32(12, cdSize, true);
      ev.setUint32(16, cdStart, true);
      ev.setUint16(20, 0, true);
      parts.push(eocd);

      const total = cdStart + cdSize + 22;
      const out = new Uint8Array(total);
      let pos = 0;
      parts.forEach(p => { out.set(p, pos); pos += p.length; });
      return out;
    }

    function buildXlsxBlob(rawSheets) {
      const sheets = sanitizeSheetNames(rawSheets && rawSheets.length ? rawSheets : [{ name: 'Data', headers: ['Info'], rows: [] }]);
      const overrides = sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('');
      const contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        overrides + '</Types>';

      const rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        '</Relationships>';

      const wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
        `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
        '</Relationships>';

      const workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        sheets.map((s, i) => `<sheet name="${xmlEsc(s.safeName)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') +
        '</sheets></workbook>';

      const stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<fonts count="2"><font><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
        '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1D4ED8"/><bgColor indexed="64"/></patternFill></fill></fills>' +
        '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border></borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs>' +
        '</styleSheet>';

      const entries = [
        { name: '[Content_Types].xml', data: contentTypes },
        { name: '_rels/.rels', data: rootRels },
        { name: 'xl/workbook.xml', data: workbookXml },
        { name: 'xl/_rels/workbook.xml.rels', data: wbRels },
        { name: 'xl/styles.xml', data: stylesXml }
      ];
      sheets.forEach((s, i) => {
        entries.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: buildWorksheetXml(s.headers, s.rows) });
      });

      const zipBytes = buildZip(entries);
      return new Blob([zipBytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }

    async function unzipEntries(buffer) {
      const bytes = new Uint8Array(buffer);
      const dv = new DataView(buffer);
      let eocdPos = -1;
      const minPos = Math.max(0, bytes.length - 65558);
      for (let i = bytes.length - 22; i >= minPos; i--) {
        if (dv.getUint32(i, true) === 0x06054b50) { eocdPos = i; break; }
      }
      if (eocdPos < 0) throw new Error('अमान्य XLSX / ZIP फ़ाइल संरचना।');

      const cdCount = dv.getUint16(eocdPos + 10, true);
      let pos = dv.getUint32(eocdPos + 16, true);
      const files = {};

      for (let i = 0; i < cdCount; i++) {
        if (pos + 46 > bytes.length || dv.getUint32(pos, true) !== 0x02014b50) break;
        const method = dv.getUint16(pos + 10, true);
        const compSize = dv.getUint32(pos + 20, true);
        const fnameLen = dv.getUint16(pos + 28, true);
        const extraLen = dv.getUint16(pos + 30, true);
        const cmtLen = dv.getUint16(pos + 32, true);
        const lfhOffset = dv.getUint32(pos + 42, true);
        const fname = td.decode(bytes.subarray(pos + 46, pos + 46 + fnameLen));
        pos += 46 + fnameLen + extraLen + cmtLen;

        if (lfhOffset + 30 <= bytes.length && dv.getUint32(lfhOffset, true) === 0x04034b50) {
          const lfNameLen = dv.getUint16(lfhOffset + 26, true);
          const lfExtraLen = dv.getUint16(lfhOffset + 28, true);
          const dataStart = lfhOffset + 30 + lfNameLen + lfExtraLen;
          const rawSlice = bytes.subarray(dataStart, dataStart + compSize);
          let outBytes;
          if (method === 0) {
            outBytes = rawSlice;
          } else if (method === 8) {
            if (typeof DecompressionStream === 'undefined') {
              throw new Error('यह ब्राउज़र DEFLATE XLSX डिकम्प्रेशन सपोर्ट नहीं करता।');
            }
            const ds = new DecompressionStream('deflate-raw');
            const decompBuf = await new Response(new Blob([rawSlice]).stream().pipeThrough(ds)).arrayBuffer();
            outBytes = new Uint8Array(decompBuf);
          } else {
            continue;
          }
          files[fname.replace(/^\/+/, '')] = td.decode(outBytes);
        }
      }
      return files;
    }

    function parseXml(xmlText) {
      return new DOMParser().parseFromString(xmlText, 'text/xml');
    }

    async function parseXlsxBuffer(buffer) {
      const files = await unzipEntries(buffer);
      const sharedStrings = [];
      if (files['xl/sharedStrings.xml']) {
        const ssDoc = parseXml(files['xl/sharedStrings.xml']);
        ssDoc.querySelectorAll('si').forEach(si => {
          const parts = [];
          si.querySelectorAll('t').forEach(t => parts.push(t.textContent || ''));
          sharedStrings.push(parts.join(''));
        });
      }

      const relMap = {};
      if (files['xl/_rels/workbook.xml.rels']) {
        const relDoc = parseXml(files['xl/_rels/workbook.xml.rels']);
        relDoc.querySelectorAll('Relationship').forEach(rel => {
          const id = rel.getAttribute('Id');
          let target = (rel.getAttribute('Target') || '').replace(/^\/+/, '');
          if (target && !target.startsWith('xl/')) target = 'xl/' + target;
          if (id && target) relMap[id] = target;
        });
      }

      const sheetsOut = {};
      const wbXml = files['xl/workbook.xml'];
      const sheetDescriptors = [];
      if (wbXml) {
        const wbDoc = parseXml(wbXml);
        wbDoc.querySelectorAll('sheet').forEach((sh, idx) => {
          const name = sh.getAttribute('name') || ('Sheet' + (idx + 1));
          const rid = sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || sh.getAttribute('r:id');
          const target = (rid && relMap[rid]) || `xl/worksheets/sheet${idx + 1}.xml`;
          sheetDescriptors.push({ name, target });
        });
      }

      sheetDescriptors.forEach(desc => {
        const xml = files[desc.target];
        if (!xml) return;
        const doc = parseXml(xml);
        const matrix = [];
        doc.querySelectorAll('sheetData > row').forEach(rowEl => {
          const rowArr = [];
          let fallbackIdx = 0;
          rowEl.querySelectorAll('c').forEach(cEl => {
            const refIdx = colIdxFromRef(cEl.getAttribute('r'));
            const ci = refIdx >= 0 ? refIdx : fallbackIdx;
            fallbackIdx = ci + 1;
            const t = cEl.getAttribute('t') || '';
            let val = '';
            if (t === 's') {
              const v = cEl.querySelector('v');
              val = v ? (sharedStrings[Number(v.textContent)] ?? '') : '';
            } else if (t === 'inlineStr') {
              const ts = [];
              cEl.querySelectorAll('is t').forEach(tNode => ts.push(tNode.textContent || ''));
              val = ts.join('');
            } else if (t === 'b') {
              const v = cEl.querySelector('v');
              val = v ? (v.textContent === '1' || v.textContent === 'true') : false;
            } else if (t === 'str' || t === 'e') {
              const v = cEl.querySelector('v');
              val = v ? (v.textContent || '') : '';
            } else {
              const v = cEl.querySelector('v');
              if (v && v.textContent !== '') {
                const num = Number(v.textContent);
                val = Number.isFinite(num) ? num : v.textContent;
              }
            }
            rowArr[ci] = val;
          });
          matrix.push(rowArr);
        });

        if (!matrix.length) {
          sheetsOut[desc.name] = { headers: [], records: [] };
          return;
        }
        const headers = (matrix[0] || []).map(h => String(h ?? '').trim());
        const records = [];
        for (let r = 1; r < matrix.length; r++) {
          const row = matrix[r] || [];
          const obj = {};
          let hasAny = false;
          headers.forEach((h, ci) => {
            if (!h) return;
            const v = row[ci] !== undefined ? row[ci] : '';
            if (v !== '' && v !== null && v !== undefined) hasAny = true;
            obj[h] = v;
          });
          if (hasAny) records.push(obj);
        }
        sheetsOut[desc.name] = { headers, records };
      });

      return sheetsOut;
    }

    function parseCsvText(text) {
      const clean = String(text || '').replace(/^\uFEFF/, '');
      const rows = [];
      let row = [];
      let field = '';
      let inQuotes = false;
      for (let i = 0; i < clean.length; i++) {
        const ch = clean[i];
        if (inQuotes) {
          if (ch === '"' && clean[i + 1] === '"') {
            field += '"';
            i++;
          } else if (ch === '"') {
            inQuotes = false;
          } else {
            field += ch;
          }
        } else if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(field);
          field = '';
        } else if (ch === '\r' || ch === '\n') {
          if (ch === '\r' && clean[i + 1] === '\n') i++;
          row.push(field);
          if (row.some(c => c !== '')) rows.push(row);
          row = [];
          field = '';
        } else {
          field += ch;
        }
      }
      row.push(field);
      if (row.some(c => c !== '')) rows.push(row);
      if (!rows.length) return { Sheet1: { headers: [], records: [] } };
      const headers = rows[0].map(h => String(h || '').trim());
      const records = rows.slice(1).map(r => {
        const obj = {};
        headers.forEach((h, ci) => { if (h) obj[h] = r[ci] ?? ''; });
        return obj;
      });
      return { Sheet1: { headers, records } };
    }

    return { buildXlsxBlob, parseXlsxBuffer, parseCsvText };
  })();

  function normalizeExcelDate(val) {
    if (val === null || val === undefined || val === '') return '';
    if (typeof val === 'number' && Number.isFinite(val)) {
      if (val > 25000 && val < 75000) {
        const dt = new Date(Math.round((val - 25569) * 86400 * 1000));
        return dt.toISOString().slice(0, 10);
      }
      return String(val);
    }
    const s = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const dmy = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
    if (dmy) return `${dmy[3]} -${dmy[2]} -${dmy[1]} `;
    return s.slice(0, 10);
  }

  function normalizeExcelDateTime(val) {
    if (val === null || val === undefined || val === '') return '';
    if (typeof val === 'number' && Number.isFinite(val) && val > 25000 && val < 75000) {
      const dt = new Date(Math.round((val - 25569) * 86400 * 1000));
      return dt.toISOString().slice(0, 19);
    }
    const raw = String(val).trim();
    const tMatch = raw.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?/i);
    const iso = normalizeExcelDate(raw);
    if (!iso) return '';
    if (tMatch) {
      let hr = Number(tMatch[1]) || 0;
      const min = String(Number(tMatch[2]) || 0).padStart(2, '0');
      const sec = String(Number(tMatch[3]) || 0).padStart(2, '0');
      const ap = (tMatch[4] || '').toUpperCase();
      if (ap === 'PM' && hr < 12) hr += 12;
      else if (ap === 'AM' && hr === 12) hr = 0;
      return `${iso.trim()}T${String(hr).padStart(2, '0')}:${min}:${sec}`;
    }
    return iso.trim() + 'T10:00:00';
  }

  function toBoolVal(val) {
    if (typeof val === 'boolean') return val;
    const s = String(val ?? '').trim().toUpperCase();
    return s === 'TRUE' || s === 'YES' || s === '1' || s === 'हाँ';
  }

  function toNumVal(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function safeJsonParse(str, fallback) {
    if (!str || typeof str !== 'string') return fallback;
    try {
      return JSON.parse(str);
    } catch (e) {
      return fallback;
    }
  }

  function computeRangeBounds(mode, fromVal, toVal) {
    const todayIso = getTodayIsoLocal();
    const [y, m] = todayIso.split('-').map(Number);
    if (mode === 'fy') {
      const fyStartYear = m >= 4 ? y : (y - 1);
      const from = `${fyStartYear}-04-01`;
      const to = `${fyStartYear + 1}-03 - 31`;
      const enRange = `FY ${fyStartYear} -${String(fyStartYear + 1).slice(-2)} (${fmtDateIN(from)} to ${fmtDateIN(to)})`;
      return { mode, from, to, label: `FY ${fyStartYear} -${String(fyStartYear + 1).slice(-2)} (${fmtDateIN(from)} से ${fmtDateIN(to)})`, enLabel: enRange };
    }
    if (mode === 'this_month') {
      const from = `${y} -${String(m).padStart(2, '0')}-01`;
      const lastDay = new Date(y, m, 0).getDate();
      const to = `${y} -${String(m).padStart(2, '0')} -${String(lastDay).padStart(2, '0')} `;
      return { mode, from, to, label: `इस माह(${fmtDateIN(from)} से ${fmtDateIN(to)})`, enLabel: `This Month(${fmtDateIN(from)} to ${fmtDateIN(to)})` };
    }
    if (mode === 'last_month') {
      const dt = new Date(y, m - 2, 1);
      const ly = dt.getFullYear();
      const lm = dt.getMonth() + 1;
      const from = `${ly} -${String(lm).padStart(2, '0')}-01`;
      const lastDay = new Date(ly, lm, 0).getDate();
      const to = `${ly} -${String(lm).padStart(2, '0')} -${String(lastDay).padStart(2, '0')} `;
      return { mode, from, to, label: `पिछला माह(${fmtDateIN(from)} से ${fmtDateIN(to)})`, enLabel: `Last Month(${fmtDateIN(from)} to ${fmtDateIN(to)})` };
    }
    if (mode === 'custom') {
      const from = fromVal || '';
      const to = toVal || '';
      const lbl = (from || to)
        ? `${from ? fmtDateIN(from) : 'शुरू'} से ${to ? fmtDateIN(to) : 'आज'} `
        : 'कस्टम डेट रेंज';
      const enLbl = (from || to)
        ? `${from ? fmtDateIN(from) : 'Start'} to ${to ? fmtDateIN(to) : 'Today'} `
        : 'Custom Date Range';
      return { mode, from, to, label: lbl, enLabel: enLbl };
    }
    return { mode: 'all', from: '', to: '', label: 'सभी डेटा (All Time)', enLabel: 'All Time' };
  }

  function getBackupDateBounds(context) {
    if (context === 'del') {
      return computeRangeBounds(delRangeMode, $('delDateFrom')?.value, $('delDateTo')?.value);
    }
    if (context === 'res') {
      return computeRangeBounds($('resDateRangeMode')?.value || 'all', $('resDateFrom')?.value, $('resDateTo')?.value);
    }
    return computeRangeBounds(bkRangeMode, $('bkDateFrom')?.value, $('bkDateTo')?.value);
  }

  function getRecordIsoDate(headKey, item) {
    if (!item || typeof item !== 'object') return '';
    if (headKey === 'sales') {
      return normalizeExcelDate(item.saleDate || (item.checkinAt || '').slice(0, 10) || (item.createdAt || '').slice(0, 10) || item.date);
    }
    if (headKey === 'registrations') {
      return normalizeExcelDate(item.regDate || (item.createdAt || '').slice(0, 10) || item.date);
    }
    if (headKey === 'tokenBookings' || headKey === 'helpRequests' || headKey === 'followups') {
      return normalizeExcelDate(item.date || (item.createdAt || '').slice(0, 10));
    }
    return normalizeExcelDate(item.date || (item.createdAt || '').slice(0, 10));
  }

  function dateMatchesBounds(isoDate, bounds) {
    if (!bounds || bounds.mode === 'all') return true;
    if (!isoDate) return false;
    if (bounds.from && isoDate < bounds.from) return false;
    if (bounds.to && isoDate > bounds.to) return false;
    return true;
  }

  function filterListByBounds(headKey, list, bounds) {
    const arr = Array.isArray(list) ? list : [];
    if (!bounds || bounds.mode === 'all') return arr;
    return arr.filter(item => dateMatchesBounds(getRecordIsoDate(headKey, item), bounds));
  }

  function mergeOrReplaceArray(existingArr, importedArr, bounds, mode, datedHeadKey, matchFn) {
    const base = Array.isArray(existingArr) ? existingArr.slice() : [];
    const incoming = Array.isArray(importedArr) ? importedArr : [];
    if (mode === 'replace') {
      if (!datedHeadKey || !bounds || bounds.mode === 'all') {
        return incoming;
      }
      const kept = base.filter(x => !dateMatchesBounds(getRecordIsoDate(datedHeadKey, x), bounds));
      return kept.concat(incoming);
    }
    incoming.forEach(inc => {
      const idx = base.findIndex(cur => matchFn(cur, inc));
      if (idx >= 0) base[idx] = Object.assign({}, base[idx], inc);
      else base.push(inc);
    });
    return base;
  }

  const PERM_EN_MAP = {
    view_dashboard: 'Dashboard View',
    view_software: 'Software Info & Pricing',
    view_workshops: 'Workshop & Master Class List',
    view_registration: 'Online Registration Form',
    public_direct_reg_only: 'Direct Registration Only Mode (First Banner + Form)',
    view_add_user: 'Add Member / Admin Booking',
    view_help: 'Help / Request / Suggestion',
    view_attendance: 'Attendance Page View',
    att_bypass_location: 'Attendance by Mobile Without Location',
    public_direct_att_only: 'Direct Attendance Only Mode (First Banner + Check-In)',
    view_tx_sale: 'Transaction: Software Sale',
    view_tx_received: 'Transaction: Money Received / Paid',
    view_tx_expense: 'Transaction: Workshop Expense Entry',
    view_tx_staff: 'Transaction: Staff Payment',
    view_m_category: 'Master: Workshop Category',
    view_m_workshop: 'Master: Workshop & Master Class',
    view_m_regmaster: 'Master: Online Registration Master',
    view_m_exphead: 'Master: Expense Head',
    view_m_price: 'Master: Pricing & Offers',
    view_m_dealer: 'Master: Dealer',
    view_m_developer: 'Master: Developer',
    view_m_partner: 'Master: Manager Master',
    view_m_staff: 'Master: Staff',
    view_m_datasource: 'Master: Data Source Master',
    view_m_admin: 'Master: Admin Users',
    view_m_member: 'Master: Member Master',
    view_m_customer: 'Master: Customer Master (Regular / Irregular / Unknown)',
    view_m_whatsapp: 'Master: WhatsApp Text & Media Template Master',
    view_m_permissions: 'Master: Role Permissions',
    view_r_workshop: 'Report: Registration & Sales Report',
    view_r_followup: 'Report: Follow-up & Member Activity History',
    view_r_staff: 'Report: Staff Report',
    view_r_financial: 'Report: Financial Position & Share',
    view_r_ledger: 'Report: Dealer & Promoter Ledger',
    view_r_credentials: 'Report: Client User ID & PIN List',
    view_user: 'My Portal',
    view_backup: 'Backup & System Settings',
    eu_view_pass: 'End User Portal: View Pass Card',
    eu_view_software: 'End User Portal: Change PIN Card',
    eu_change_pin: 'End User Portal: Change PIN',
    dlr_view_sales: 'Dealer Portal: View Sales & Commission',
    dlr_view_ledger: 'Dealer Portal: View Ledger',
    dlr_change_pass: 'Dealer Portal: Change Password',
    manage_installments: 'Installment Configuration Permission',
    view_dash_carousel: 'Dashboard Slides Master Switch',
    dash_slide_features: 'Dashboard: Special Features',
    dash_slide_benefits: 'Dashboard: Software Benefits',
    dash_slide_mrp: 'Dashboard/Pricing: Software MRP',
    dash_slide_launching: 'Dashboard/Pricing: Software Launching Offer',
    dash_slide_ws_offer: 'Dashboard/Pricing: Workshop Day Special Offer'
  };

  const BACKUP_HEAD_DEFS = [
    // ---- 1. TRANSACTIONS ----
    {
      key: 'sales',
      group: 'tx',
      sheetName: 'Software_Sales',
      aliases: ['software_sales', 'sales', 'sale', 'tx_sale'],
      enLabel: 'Software Sales',
      label: '💰 सॉफ्टवेयर सेल (Sales)',
      dated: true,
      getRows(bounds) {
        const list = filterListByBounds('sales', db.registrations.filter(r => r.purchased), bounds);
        const headers = ['ID', 'SaleDate', 'Name', 'Mobile', 'ClientCity', 'Address', 'Email', 'Studio', 'WorkshopID', 'Mode', 'WorkshopCity', 'Purchased', 'FinalAmount', 'PaidAmount', 'BalanceAmount', 'PayMode', 'UtrNo', 'DealerID', 'DealerName', 'CommissionAmount', 'LicenseKey', 'AppliedOfferTitle', 'Note', 'InstallmentScheduleJSON'];
        const rows = list.map(r => {
          const d = db.dealers.find(x => x.id === r.dealerId);
          return [
            r.id || '', getRecordIsoDate('sales', r), r.name || '', r.mobile || '', r.clientCity || '', r.address || '',
            r.email || '', r.studio || '', r.workshopId || '', r.mode || '', r.city || '',
            true, Number(r.finalAmount) || 0,
            r.paidAmount !== undefined ? Number(r.paidAmount) : Number(r.finalAmount) || 0,
            Number(r.balanceAmount) || 0, r.payMode || '', r.utrNo || '', r.dealerId || '',
            d ? d.name : 'Direct Company', Number(r.commissionAmount) || 0, r.licenseKey || '',
            r.appliedOfferTitle || '', r.note || '',
            r.installmentSchedule ? JSON.stringify(r.installmentSchedule) : ''
          ];
        });
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => {
          const mobile = String(rec.Mobile || '').replace(/\D/g, '').slice(-10);
          const id = String(rec.ID || '').trim() || ('REG-' + Date.now() + '-' + i);
          const saleDate = normalizeExcelDate(rec.SaleDate) || getTodayIsoLocal();
          const finalAmount = toNumVal(rec.FinalAmount, 0);
          const paidAmount = rec.PaidAmount !== '' && rec.PaidAmount !== undefined ? toNumVal(rec.PaidAmount, finalAmount) : finalAmount;
          const balanceAmount = rec.BalanceAmount !== '' && rec.BalanceAmount !== undefined ? toNumVal(rec.BalanceAmount, Math.max(0, finalAmount - paidAmount)) : Math.max(0, finalAmount - paidAmount);
          return {
            id,
            name: String(rec.Name || 'Customer').trim(),
            mobile,
            clientCity: String(rec.ClientCity || '').trim(),
            address: String(rec.Address || '').trim(),
            email: String(rec.Email || '').trim(),
            studio: String(rec.Studio || '').trim(),
            workshopId: String(rec.WorkshopID || '').trim(),
            mode: String(rec.Mode || 'Offline').trim(),
            city: String(rec.WorkshopCity || rec.ClientCity || '').trim(),
            date: saleDate,
            saleDate,
            userId: mobile || id,
            pin: gen4DigitPin(),
            status: 'Attended',
            purchased: rec.Purchased !== undefined && rec.Purchased !== '' ? toBoolVal(rec.Purchased) : true,
            finalAmount,
            paidAmount,
            balanceAmount,
            payMode: String(rec.PayMode || 'UPI').trim(),
            utrNo: String(rec.UtrNo || '').trim(),
            dealerId: String(rec.DealerID || '').trim(),
            commissionAmount: toNumVal(rec.CommissionAmount, 0),
            licenseKey: String(rec.LicenseKey || '').trim(),
            appliedOfferTitle: String(rec.AppliedOfferTitle || '').trim(),
            note: String(rec.Note || '').trim(),
            installmentSchedule: safeJsonParse(rec.InstallmentScheduleJSON, []),
            createdAt: saleDate + 'T10:00:00'
          };
        });
        const filtered = filterListByBounds('sales', mapped, bounds);
        if (mode === 'replace') {
          db.registrations = db.registrations.filter(r => !r.purchased || (bounds.mode !== 'all' && !dateMatchesBounds(getRecordIsoDate('sales', r), bounds)));
          filtered.forEach(item => db.registrations.push(item));
        } else {
          filtered.forEach(item => {
            const idx = db.registrations.findIndex(x => (item.id && x.id === item.id) || (item.mobile && x.mobile === item.mobile && String(x.workshopId || '') === String(item.workshopId || '')));
            if (idx >= 0) db.registrations[idx] = Object.assign({}, db.registrations[idx], item, { pin: db.registrations[idx].pin || item.pin });
            else db.registrations.push(item);
          });
        }
        return filtered.length;
      }
    },
    {
      key: 'registrations',
      group: 'tx',
      sheetName: 'Registrations',
      aliases: ['registrations', 'registration', 'clients', 'regs'],
      enLabel: 'Registrations & Attendance',
      label: '📝 रजिस्ट्रेशन व उपस्थिति',
      dated: true,
      getRows(bounds) {
        const rankMap = getWorkshopRegRankMap(db.registrations);
        const attRankMap = getWorkshopAttRankMap(db.registrations);
        const list = sortWorkshopReportRows(filterListByBounds('registrations', db.registrations, bounds), rankMap, attRankMap);
        const headers = ['ID', 'RegisteredDate', 'RegisteredTime', 'RegOrder', 'First5Discount', 'Name', 'Mobile', 'ClientCity', 'State', 'Address', 'Email', 'Studio', 'BusinessType', 'WorkshopID', 'WorkshopTitle', 'Mode', 'WorkshopCity', 'WorkshopDate', 'Time', 'UserID', 'PIN', 'Status', 'AttendanceMethod', 'CheckinAt', 'AttendanceTime', 'AttOrder', 'First5EarlyAttendance', 'Purchased', 'SoftwareInstalled', 'FinalAmount', 'PaidAmount', 'BalanceAmount', 'PayMode', 'DealerID', 'CommissionAmount', 'LicenseKey', 'RescheduledFrom', 'Note', 'CreatedAt', 'InstallmentScheduleJSON'];
        const rows = list.map(r => {
          const ws = getWorkshopById(r.workshopId);
          const rk = rankMap[r.id];
          const tInfo = (rk && rk.info) || getRegTimestampInfo(r);
          const attInfo = r.checkinAt ? getAttTimestampInfo(r) : null;
          const attRk = attRankMap[r.id];
          return [
            r.id || '', tInfo.isoDate || normalizeExcelDate(r.regDate || r.createdAt), tInfo.time12, rk ? rk.rank : '', (rk && rk.isEarlyEligible) ? 'Yes (Top 5)' : 'NO',
            r.name || '', r.mobile || '', r.clientCity || '', r.state || extractStateFromRecord(r, ws), r.address || '', r.email || '', r.studio || '', r.businessType || '',
            r.workshopId || '', ws ? ws.title : '', r.mode || '', r.city || '', r.date || '', r.time || '',
            r.userId || r.mobile || '', r.pin || '', r.status || 'Registered', r.attendanceMethod || '',
            r.checkinAt || '', (attInfo && attInfo.hasTime) ? attInfo.time12 : '', attRk ? attRk.rank : '', (attRk && attRk.isEarlyEligible) ? `Yes (Early #${attRk.rank})` : 'NO', !!r.purchased, !!r.softwareInstalled, Number(r.finalAmount) || 0,
            r.paidAmount !== undefined ? Number(r.paidAmount) : (r.purchased ? Number(r.finalAmount) || 0 : 0),
            Number(r.balanceAmount) || 0, r.payMode || '', r.dealerId || '', Number(r.commissionAmount) || 0,
            r.licenseKey || '', r.rescheduledFrom || '', r.note || '', r.createdAt || '',
            r.installmentSchedule ? JSON.stringify(r.installmentSchedule) : ''
          ];
        });
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => {
          const rawMob = rec.Mobile ?? rec['Mobile Number'] ?? rec['WhatsApp Number'] ?? rec['WhatsApp'] ?? rec.Phone ?? '';
          const mobile = String(rawMob).replace(/\D/g, '').slice(-10);
          const id = String(rec.ID || '').trim() || ('REG-' + Date.now() + '-' + i);
          const wsDate = normalizeExcelDate(rec.WorkshopDate || rec.Date) || '2026-11-19';
          const rawRegDt = rec.RegisteredDate || rec['regstration date & time'] || rec['Ragistration date & time'] || rec['Registration date & time'] || rec.Timestamp || rec.CreatedAt || '';
          const regDate = normalizeExcelDate(rawRegDt) || wsDate || getTodayIsoLocal();
          const createdRaw = String(rec.CreatedAt || '').trim();
          const createdAt = createdRaw || normalizeExcelDateTime(rawRegDt) || (regDate ? regDate + 'T10:00:00' : new Date().toISOString());
          const purchased = toBoolVal(rec.Purchased);
          const finalAmount = toNumVal(rec.FinalAmount, 0);
          const cityVal = String(rec.ClientCity || rec['Your City / Village'] || rec.CITY || rec.City || '').trim();
          const stateVal = String(rec.State || rec.STATE || '').trim().toUpperCase();
          const addrVal = String(rec.Address || rec.ADDRESS || cityVal || '').trim();
          const bizVal = String(rec.BusinessType || rec['BUSSINESS TYPE'] || rec['bussinass type'] || rec['Business Type'] || '').trim();
          return {
            id,
            regDate,
            name: String(rec.Name || rec.NAME || rec['Full Name'] || '').trim(),
            mobile,
            clientCity: cityVal,
            state: stateVal,
            address: addrVal,
            email: String(rec.Email || '').trim(),
            studio: String(rec.Studio || '').trim(),
            businessType: bizVal,
            workshopId: String(rec.WorkshopID || 'WS-101').trim(),
            mode: String(rec.Mode || 'Offline').trim(),
            city: String(rec.WorkshopCity || 'BILASPUR (C.G.)').trim(),
            date: wsDate,
            time: String(rec.Time || '11:00 AM - 03:00 PM').trim(),
            userId: String(rec.UserID || mobile || id).trim(),
            pin: String(rec.PIN || gen4DigitPin()).trim(),
            status: String(rec.Status || 'Registered').trim(),
            attendanceMethod: String(rec.AttendanceMethod || '').trim(),
            checkinAt: String(rec.CheckinAt || '').trim(),
            purchased,
            softwareInstalled: toBoolVal(rec.SoftwareInstalled),
            finalAmount,
            paidAmount: rec.PaidAmount !== '' && rec.PaidAmount !== undefined ? toNumVal(rec.PaidAmount, finalAmount) : (purchased ? finalAmount : 0),
            balanceAmount: toNumVal(rec.BalanceAmount, 0),
            payMode: String(rec.PayMode || '').trim(),
            dealerId: String(rec.DealerID || '').trim(),
            commissionAmount: toNumVal(rec.CommissionAmount, 0),
            licenseKey: String(rec.LicenseKey || '').trim(),
            rescheduledFrom: String(rec.RescheduledFrom || '').trim(),
            note: String(rec.Note || '').trim(),
            createdAt,
            installmentSchedule: safeJsonParse(rec.InstallmentScheduleJSON, [])
          };
        });
        const filtered = filterListByBounds('registrations', mapped, bounds);
        db.registrations = mergeOrReplaceArray(
          db.registrations,
          filtered,
          bounds,
          mode,
          'registrations',
          (cur, inc) => (inc.id && cur.id === inc.id) || (inc.mobile && cur.mobile === inc.mobile && String(cur.workshopId || '') === String(inc.workshopId || ''))
        );
        return filtered.length;
      }
    },
    {
      key: 'tokenBookings',
      group: 'tx',
      sheetName: 'Token_Bookings',
      aliases: ['token_bookings', 'tokenbookings', 'bookings'],
      enLabel: 'Token Bookings',
      label: '🎫 टोकन मनी बुकिंग',
      dated: true,
      getRows(bounds) {
        const list = filterListByBounds('tokenBookings', db.tokenBookings, bounds);
        const headers = ['ID', 'Date', 'Name', 'Mobile', 'City', 'WorkshopID', 'OfferType', 'TotalPrice', 'TokenAmount', 'BalanceAmount', 'PayMode', 'UtrNo', 'Installments', 'InstallmentDurationDays', 'Status', 'CreatedAt', 'RawJSON'];
        const rows = list.map(b => [
          b.id || '', normalizeExcelDate(b.date || b.createdAt), b.name || '', b.mobile || '', b.city || '',
          b.workshopId || '', b.offerType || '', Number(b.totalPrice) || 0, Number(b.tokenAmount) || 0,
          Number(b.balanceAmount) || 0, b.payMode || '', b.utrNo || '', Number(b.installmentCount) || 1,
          Number(b.installmentDurationDays) || 30, b.status || 'Confirmed', b.createdAt || '', JSON.stringify(b)
        ]);
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => {
          const raw = safeJsonParse(rec.RawJSON, null);
          if (raw && typeof raw === 'object') return raw;
          const date = normalizeExcelDate(rec.Date) || getTodayIsoLocal();
          return {
            id: String(rec.ID || ('TB-' + Date.now() + '-' + i)).trim(),
            date,
            name: String(rec.Name || '').trim(),
            mobile: String(rec.Mobile || '').replace(/\D/g, '').slice(-10),
            city: String(rec.City || '').trim(),
            workshopId: String(rec.WorkshopID || '').trim(),
            offerType: String(rec.OfferType || '').trim(),
            totalPrice: toNumVal(rec.TotalPrice, 0),
            tokenAmount: toNumVal(rec.TokenAmount, 0),
            balanceAmount: toNumVal(rec.BalanceAmount, 0),
            payMode: String(rec.PayMode || 'UPI').trim(),
            utrNo: String(rec.UtrNo || '').trim(),
            installmentCount: toNumVal(rec.Installments, 1),
            installmentDurationDays: toNumVal(rec.InstallmentDurationDays, 30),
            status: String(rec.Status || 'Confirmed').trim(),
            createdAt: String(rec.CreatedAt || (date + 'T10:00:00')).trim()
          };
        });
        const filtered = filterListByBounds('tokenBookings', mapped, bounds);
        db.tokenBookings = mergeOrReplaceArray(db.tokenBookings, filtered, bounds, mode, 'tokenBookings', (c, n) => c.id === n.id);
        return filtered.length;
      }
    },
    {
      key: 'ledger',
      group: 'tx',
      sheetName: 'Money_Received_Ledger',
      aliases: ['money_received_ledger', 'ledger', 'received', 'tx_received'],
      enLabel: 'Money Received & Ledger',
      label: '💵 पेमेंट प्राप्त / हिसाब',
      dated: true,
      getRows(bounds) {
        const list = filterListByBounds('ledger', db.ledger, bounds);
        const headers = ['ID', 'Date', 'Category', 'PartyID', 'PartyName', 'Type', 'Amount', 'Mode', 'Note'];
        const rows = list.map(l => [
          l.id || '', l.date || '', l.category || '', l.partyId || '', l.partyName || '',
          l.type || 'Received', Number(l.amount) || 0, l.mode || '', l.note || ''
        ]);
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('LED-' + Date.now() + '-' + i)).trim(),
          date: normalizeExcelDate(rec.Date) || getTodayIsoLocal(),
          category: String(rec.Category || 'Dealer').trim(),
          partyId: String(rec.PartyID || 'GENERAL').trim(),
          partyName: String(rec.PartyName || '').trim(),
          type: String(rec.Type || 'Received').trim(),
          amount: toNumVal(rec.Amount, 0),
          mode: String(rec.Mode || 'UPI').trim(),
          note: String(rec.Note || '').trim()
        }));
        const filtered = filterListByBounds('ledger', mapped, bounds);
        db.ledger = mergeOrReplaceArray(db.ledger, filtered, bounds, mode, 'ledger', (c, n) => c.id === n.id);
        return filtered.length;
      }
    },
    {
      key: 'expenses',
      group: 'tx',
      sheetName: 'Expenses',
      aliases: ['expenses', 'expense', 'tx_expense'],
      enLabel: 'Expenses',
      label: '🧾 खर्चा एंट्री (Expense)',
      dated: true,
      getRows(bounds) {
        const list = filterListByBounds('expenses', db.expenses, bounds);
        const headers = ['ID', 'Date', 'WorkshopID', 'WorkshopCity', 'HeadID', 'ExpenseHeadName', 'Amount', 'PaidBy', 'Note'];
        const rows = list.map(ex => {
          const ws = getWorkshopById(ex.workshopId);
          const hd = db.expenseHeads.find(h => h.id === ex.headId);
          return [
            ex.id || '', ex.date || '', ex.workshopId || '', ws ? ws.city : '',
            ex.headId || '', hd ? hd.name : '', Number(ex.amount) || 0, ex.paidBy || '', ex.note || ''
          ];
        });
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('EXP-' + Date.now() + '-' + i)).trim(),
          date: normalizeExcelDate(rec.Date) || getTodayIsoLocal(),
          workshopId: String(rec.WorkshopID || '').trim(),
          headId: String(rec.HeadID || '').trim(),
          amount: toNumVal(rec.Amount, 0),
          paidBy: String(rec.PaidBy || 'Cash').trim(),
          note: String(rec.Note || '').trim()
        }));
        const filtered = filterListByBounds('expenses', mapped, bounds);
        db.expenses = mergeOrReplaceArray(db.expenses, filtered, bounds, mode, 'expenses', (c, n) => c.id === n.id);
        return filtered.length;
      }
    },
    {
      key: 'staffPayments',
      group: 'tx',
      sheetName: 'Staff_Payments',
      aliases: ['staff_payments', 'staffpayments', 'staff_pay', 'tx_staff'],
      enLabel: 'Staff Payments',
      label: '👷‍♂️ स्टाफ पेमेंट',
      dated: true,
      getRows(bounds) {
        const list = filterListByBounds('staffPayments', db.staffPayments, bounds);
        const headers = ['ID', 'Date', 'StaffID', 'StaffName', 'Type', 'Amount', 'Mode', 'Note'];
        const rows = list.map(sp => {
          const st = db.staff.find(x => x.id === sp.staffId);
          return [sp.id || '', sp.date || '', sp.staffId || '', st ? st.name : '', sp.type || 'Salary', Number(sp.amount) || 0, sp.mode || '', sp.note || ''];
        });
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('SP-' + Date.now() + '-' + i)).trim(),
          date: normalizeExcelDate(rec.Date) || getTodayIsoLocal(),
          staffId: String(rec.StaffID || '').trim(),
          type: String(rec.Type || 'Salary').trim(),
          amount: toNumVal(rec.Amount, 0),
          mode: String(rec.Mode || 'Cash').trim(),
          note: String(rec.Note || '').trim()
        }));
        const filtered = filterListByBounds('staffPayments', mapped, bounds);
        db.staffPayments = mergeOrReplaceArray(db.staffPayments, filtered, bounds, mode, 'staffPayments', (c, n) => c.id === n.id);
        return filtered.length;
      }
    },

    // ---- 2. MASTERS & IMPORTANT DATA ----
    {
      key: 'categories',
      group: 'master',
      sheetName: 'Categories',
      aliases: ['categories', 'category', 'm_category'],
      enLabel: 'Workshop Categories',
      label: '📂 वर्कशॉप कैटेगरी',
      dated: false,
      getRows() {
        const headers = ['ID', 'Name', 'TypeLabel', 'Mode', 'Enabled', 'AllowDeveloper', 'AllowDealer'];
        const rows = (db.categories || []).map(c => [
          c.id || '', c.name || '', c.typeLabel || '', c.mode || 'Offline',
          !!c.enabled, c.allowDeveloper !== false, c.allowDealer !== false
        ]);
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('CAT-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim(),
          typeLabel: String(rec.TypeLabel || '').trim(),
          mode: String(rec.Mode || 'Offline').trim(),
          enabled: rec.Enabled !== '' ? toBoolVal(rec.Enabled) : true,
          allowDeveloper: rec.AllowDeveloper !== '' ? toBoolVal(rec.AllowDeveloper) : true,
          allowDealer: rec.AllowDealer !== '' ? toBoolVal(rec.AllowDealer) : true
        }));
        db.categories = mergeOrReplaceArray(db.categories, mapped, bounds, mode, null, (c, n) => c.id === n.id);
        return mapped.length;
      }
    },
    {
      key: 'workshops',
      group: 'master',
      sheetName: 'Workshops',
      aliases: ['workshops', 'workshop', 'classes', 'm_workshop'],
      enLabel: 'Workshops & Master Classes',
      label: '📅 वर्कशॉप / मास्टर क्लास मास्टर',
      dated: true,
      getRows(bounds) {
        const list = filterListByBounds('workshops', db.workshops, bounds);
        const headers = ['ID', 'Date', 'Time', 'CategoryID', 'Mode', 'OrganizerType', 'OrganizerDealerID', 'OrganizerName', 'ContactNo', 'Title', 'City', 'Duration', 'Venue', 'Lat', 'Lng', 'RadiusMeters', 'Capacity', 'Status'];
        const rows = list.map(w => [
          w.id || '', w.date || '', w.time || '', w.categoryId || '', w.mode || 'Offline',
          w.organizerType || 'Developer', w.organizerDealerId || '', w.organizerName || '',
          w.contactNo || '', w.title || '', w.city || '', w.duration || '', w.venue || '',
          Number(w.lat) || 0, Number(w.lng) || 0, Number(w.radiusMeters) || 250, Number(w.capacity) || 60, w.status || 'Active'
        ]);
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('WS-' + Date.now() + '-' + i)).trim(),
          date: normalizeExcelDate(rec.Date) || getTodayIsoLocal(),
          time: String(rec.Time || '').trim(),
          categoryId: String(rec.CategoryID || 'CAT-OFFLINE').trim(),
          mode: String(rec.Mode || 'Offline').trim(),
          organizerType: String(rec.OrganizerType || 'Developer').trim(),
          organizerDealerId: String(rec.OrganizerDealerID || '').trim(),
          organizerName: String(rec.OrganizerName || 'ANSH COLOR LAB').trim(),
          contactNo: String(rec.ContactNo || '').trim(),
          title: String(rec.Title || '').trim(),
          city: String(rec.City || '').trim(),
          duration: String(rec.Duration || '').trim(),
          venue: String(rec.Venue || '').trim(),
          lat: toNumVal(rec.Lat, 22.0797),
          lng: toNumVal(rec.Lng, 82.1409),
          radiusMeters: toNumVal(rec.RadiusMeters, 250),
          capacity: toNumVal(rec.Capacity, 60),
          status: String(rec.Status || 'Active').trim()
        }));
        const filtered = filterListByBounds('workshops', mapped, bounds);
        db.workshops = mergeOrReplaceArray(db.workshops, filtered, bounds, mode, 'workshops', (c, n) => c.id === n.id);
        return filtered.length;
      }
    },
    {
      key: 'expenseHeads',
      group: 'master',
      sheetName: 'Expense_Heads',
      aliases: ['expense_heads', 'expenseheads', 'exphead', 'm_exphead'],
      enLabel: 'Expense Heads',
      label: '🏷️ एक्सपेंस हेड मास्टर',
      dated: false,
      getRows() {
        return {
          headers: ['ID', 'Name'],
          rows: (db.expenseHeads || []).map(h => [h.id || '', h.name || ''])
        };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('EH-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim()
        })).filter(x => x.name);
        db.expenseHeads = mergeOrReplaceArray(db.expenseHeads, mapped, bounds, mode, null, (c, n) => c.id === n.id);
        return mapped.length;
      }
    },
    {
      key: 'partySources',
      group: 'master',
      sheetName: 'Data_Sources',
      aliases: ['data_sources', 'partysources', 'datasources', 'm_datasource'],
      enLabel: 'Data Source Master',
      label: '🗂️ डेटा सोर्स मास्टर',
      dated: false,
      getRows() {
        const list = getPartySourcesMasterList(db);
        return {
          headers: ['Name'],
          rows: list.map(s => [s])
        };
      },
      importRows(records) {
        let count = 0;
        records.forEach(rec => {
          const nm = String(rec.Name || rec.DataSource || '').trim();
          if (nm) {
            registerPartySourceMaster(nm, db);
            count++;
          }
        });
        return count;
      }
    },
    {
      key: 'pricing',
      group: 'master',
      sheetName: 'Pricing_And_Offers',
      aliases: ['pricing_and_offers', 'pricing', 'offers', 'm_price'],
      enLabel: 'Pricing & Offers',
      label: '💲 प्राइस व ऑफर मास्टर',
      dated: false,
      getRows() {
        const headers = ['Scope', 'MRP', 'DiscountName', 'DiscountPct', 'Offer1Title', 'Offer1Value', 'EarlyTitle', 'EarlyValue', 'FirstBookTitle', 'FirstBookValue', 'AllowInstallment', 'InstallmentCount', 'InstallmentDurationDays', 'ConfigJSON'];
        const rowFromObj = (scope, p) => [
          scope, Number(p.mrp) || 0, p.discountName || '', Number(p.discountPct) || 0,
          p.offerTitle || '', Number(p.offerExtraValue) || 0, p.offerEarlyTitle || '', Number(p.offerEarlyValue) || 0,
          p.offerFirstBookTitle || '', Number(p.offerFirstBookValue) || 0,
          !!p.allowInstallment, Number(p.installmentCount) || 2, Number(p.installmentDurationDays) || 30,
          JSON.stringify(p)
        ];
        const rows = [rowFromObj('GLOBAL', db.pricing || {})];
        Object.entries(db.workshopPricing || {}).forEach(([wsId, wp]) => {
          if (wp && typeof wp === 'object') rows.push(rowFromObj(wsId, wp));
        });
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        let count = 0;
        if (mode === 'replace') db.workshopPricing = {};
        records.forEach(rec => {
          const scope = String(rec.Scope || 'GLOBAL').trim();
          const cfg = safeJsonParse(rec.ConfigJSON, null) || {
            mrp: toNumVal(rec.MRP, 10000),
            discountName: String(rec.DiscountName || 'सॉफ्टवेयर लॉन्चिंग ऑफर').trim(),
            discountPct: toNumVal(rec.DiscountPct, 30),
            offerTitle: String(rec.Offer1Title || 'अतिरिक्त छूट').trim(),
            offerExtraValue: toNumVal(rec.Offer1Value, 0),
            offerEarlyTitle: String(rec.EarlyTitle || '').trim(),
            offerEarlyValue: toNumVal(rec.EarlyValue, 0),
            offerFirstBookTitle: String(rec.FirstBookTitle || '').trim(),
            offerFirstBookValue: toNumVal(rec.FirstBookValue, 0),
            allowInstallment: toBoolVal(rec.AllowInstallment),
            installmentCount: toNumVal(rec.InstallmentCount, 2),
            installmentDurationDays: toNumVal(rec.InstallmentDurationDays, 30)
          };
          if (scope.toUpperCase() === 'GLOBAL') {
            db.pricing = Object.assign({}, db.pricing || {}, cfg);
          } else {
            db.workshopPricing = db.workshopPricing || {};
            db.workshopPricing[scope] = cfg;
          }
          count++;
        });
        return count;
      }
    },
    {
      key: 'dealers',
      group: 'master',
      sheetName: 'Dealers',
      aliases: ['dealers', 'dealer', 'm_dealer'],
      enLabel: 'Dealers',
      label: '🤝 डीलर मास्टर',
      dated: false,
      getRows() {
        const headers = ['ID', 'Name', 'City', 'Mobile', 'Email', 'UserID', 'Password', 'CommType', 'CommValue', 'Target'];
        const rows = (db.dealers || []).map(d => [
          d.id || '', d.name || '', d.city || '', d.mobile || '', d.email || '',
          d.userId || '', d.password || '', d.commType || 'percent', Number(d.commValue) || 0, Number(d.target) || 0
        ]);
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('DLR-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim(),
          city: String(rec.City || '').trim(),
          mobile: String(rec.Mobile || '').replace(/\D/g, '').slice(-10),
          email: String(rec.Email || '').trim(),
          userId: String(rec.UserID || '').trim(),
          password: String(rec.Password || '1234').trim(),
          commType: String(rec.CommType || 'percent').trim(),
          commValue: toNumVal(rec.CommValue, 0),
          target: toNumVal(rec.Target, 10)
        }));
        db.dealers = mergeOrReplaceArray(db.dealers, mapped, bounds, mode, null, (c, n) => c.id === n.id || (n.userId && c.userId === n.userId));
        return mapped.length;
      }
    },
    {
      key: 'developers',
      group: 'master',
      sheetName: 'Developer_Master',
      aliases: ['developer_master', 'developers', 'm_developer'],
      enLabel: 'Developer Master',
      label: '🛠️ डेवलपर मास्टर',
      dated: false,
      getRows() {
        return {
          headers: ['ID', 'Name', 'City', 'Mobile', 'Email', 'RoleNote', 'Status'],
          rows: (db.developers || []).map(d => [d.id || '', d.name || '', d.city || '', d.mobile || '', d.email || '', d.roleNote || '', d.status || 'Active'])
        };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('DEV-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim(),
          city: String(rec.City || '').trim(),
          mobile: String(rec.Mobile || '').replace(/\D/g, '').slice(-10),
          email: String(rec.Email || '').trim(),
          roleNote: String(rec.RoleNote || '').trim(),
          status: String(rec.Status || 'Active').trim()
        }));
        db.developers = mergeOrReplaceArray(db.developers, mapped, bounds, mode, null, (c, n) => c.id === n.id);
        return mapped.length;
      }
    },
    {
      key: 'partners',
      group: 'master',
      sheetName: 'Promoters_Share',
      aliases: ['promoters_share', 'promoters', 'coordinators_share', 'partners', 'coordinators', 'm_partner'],
      enLabel: 'Manager Master Share %',
      label: '📊 मैनेजर मास्टर',
      dated: false,
      getRows() {
        return {
          headers: ['ID', 'Name', 'Mobile', 'SharePct', 'RoleNote'],
          rows: (db.partners || []).map(p => [p.id || '', p.name || '', p.mobile || '', Number(p.sharePct) || 0, p.roleNote || ''])
        };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('PRT-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim(),
          mobile: String(rec.Mobile || '').trim(),
          sharePct: toNumVal(rec.SharePct, 0),
          roleNote: String(rec.RoleNote || '').trim()
        }));
        db.partners = mergeOrReplaceArray(db.partners, mapped, bounds, mode, null, (c, n) => c.id === n.id);
        return mapped.length;
      }
    },
    {
      key: 'staff',
      group: 'master',
      sheetName: 'Staff_Master',
      aliases: ['staff_master', 'staff', 'm_staff'],
      enLabel: 'Staff Master',
      label: '👥 स्टाफ मास्टर',
      dated: false,
      getRows() {
        return {
          headers: ['ID', 'Name', 'Mobile', 'Role', 'Salary', 'City'],
          rows: (db.staff || []).map(s => [s.id || '', s.name || '', s.mobile || '', s.role || '', Number(s.salary) || 0, s.city || ''])
        };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('STF-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim(),
          mobile: String(rec.Mobile || '').trim(),
          role: String(rec.Role || '').trim(),
          salary: toNumVal(rec.Salary, 0),
          city: String(rec.City || '').trim()
        }));
        db.staff = mergeOrReplaceArray(db.staff, mapped, bounds, mode, null, (c, n) => c.id === n.id);
        return mapped.length;
      }
    },
    {
      key: 'admins',
      group: 'master',
      sheetName: 'Admin_Master',
      aliases: ['admin_master', 'user_master', 'admins', 'm_admin'],
      enLabel: 'User Master',
      label: '🛡️ यूज़र मास्टर',
      dated: false,
      getRows() {
        return {
          headers: ['ID', 'Name', 'UserID', 'Password', 'Role', 'City'],
          rows: (db.admins || []).map(a => [a.id || '', a.name || '', a.userId || '', a.password || '', a.role || 'Admin', a.city || ''])
        };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('ADM-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim(),
          userId: String(rec.UserID || '').trim(),
          password: String(rec.Password || 'admin123').trim(),
          role: String(rec.Role || 'Admin').trim(),
          city: String(rec.City || '').trim()
        })).filter(a => a.userId);
        db.admins = mergeOrReplaceArray(db.admins, mapped, bounds, mode, null, (c, n) => c.id === n.id || c.userId.toLowerCase() === n.userId.toLowerCase());
        return mapped.length;
      }
    },
    {
      key: 'members',
      group: 'master',
      sheetName: 'Party_Master',
      aliases: ['party_master', 'members_master', 'members', 'm_member', 'client_master', 'party'],
      enLabel: 'Party Master',
      label: '🧑‍💻 पार्टी मास्टर (Party Master)',
      dated: false,
      getRows() {
        syncMembersFromRegistrations(db, true);
        return {
          headers: ['ID', 'Name', 'Mobile', 'UserID', 'PIN', 'Studio', 'Address', 'City', 'State', 'Email', 'BusinessType', 'DealerID', 'DataSource', 'SourceDetail', 'RegularClient', 'CustomerCategory', 'Status', 'JoinedDate', 'Note'],
          rows: (db.members || []).map(m => [
            m.id || '', m.name || '', m.mobile || '', m.userId || m.mobile || '', m.pin || '',
            m.studio || '', m.address || '', m.clientCity || '', m.state || '', m.email || '',
            m.businessType || '', m.dealerId || '', m.dataSource || 'WORKSHOP REGISTRATION', m.sourceDetail || '', m.isRegularClient ? 'Yes' : 'NO', m.customerCategory || (m.isRegularClient ? 'regular' : 'unknown'), m.status || 'Active', m.joinedDate || '', m.note || ''
          ])
        };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => mapExcelRowToMemberRecord(rec, i)).filter(Boolean);
        db.members = mergeOrReplaceArray(db.members, mapped, bounds, mode, null, (c, n) => c.id === n.id || (n.mobile && c.mobile === n.mobile));
        return mapped.length;
      }
    },
    {
      key: 'items',
      group: 'master',
      sheetName: 'Items_Pricing',
      aliases: ['items_pricing', 'items', 'products', 'm_price'],
      enLabel: 'Items & Dealer Pricing',
      label: '📦 आइटम व डीलर प्राइस मास्टर',
      dated: false,
      getRows() {
        const items = getItemsList();
        return {
          headers: ['ID', 'Name', 'Code', 'Enabled', 'DealerCommonPrice', 'EndUserPricingJSON', 'WorkshopPricingJSON', 'DealerCustomPricesJSON'],
          rows: items.map(it => [
            it.id,
            it.name,
            it.code || '',
            it.enabled !== false,
            Number(it.dealerCommonPrice) || 0,
            JSON.stringify(it.pricing || {}),
            JSON.stringify(it.workshopPricing || {}),
            JSON.stringify(it.dealerCustomPrices || {})
          ])
        };
      },
      importRows(records) {
        const imported = records.map((rec, i) => {
          let pr = null, wp = {}, dc = {};
          try { if (rec.EndUserPricingJSON) pr = JSON.parse(rec.EndUserPricingJSON); } catch (e) { }
          try { if (rec.WorkshopPricingJSON) wp = JSON.parse(rec.WorkshopPricingJSON); } catch (e) { }
          try { if (rec.DealerCustomPricesJSON) dc = JSON.parse(rec.DealerCustomPricesJSON); } catch (e) { }
          return normalizeItemRecord({
            id: String(rec.ID || ('ITM-' + (i + 1))).trim(),
            name: String(rec.Name || ('आइटम ' + (i + 1))).trim(),
            code: String(rec.Code || '').trim(),
            enabled: rec.Enabled !== undefined ? toBoolVal(rec.Enabled) : true,
            dealerCommonPrice: toNumVal(rec.DealerCommonPrice, 5000),
            pricing: pr,
            workshopPricing: wp,
            dealerCustomPrices: dc
          }, i, db.pricing, db.workshopPricing);
        }).filter(it => it.name);
        if (imported.length) {
          db.items = imported;
          db.pricing = imported[0].pricing;
          db.workshopPricing = imported[0].workshopPricing || {};
        }
        return imported.length;
      }
    },
    {
      key: 'rolePermissions',
      group: 'master',
      sheetName: 'Role_Permissions',
      aliases: ['role_permissions', 'permissions', 'rolepermissions', 'm_permissions'],
      enLabel: 'Role Permissions',
      label: '🔐 यूज़र मैनेजमेंट परमिशन',
      dated: false,
      getRows() {
        const rp = db.rolePermissions || getDefaultRolePermissions();
        const roleDefs = getRolesList();
        const toExCol = k => (k === 'End User' ? 'EndUser' : (k === 'Workshop Admin' ? 'WorkshopAdmin' : (k === 'Super Admin' ? 'SuperAdmin' : k)));
        const headers = ['Key', 'PermissionDescription'].concat(roleDefs.map(r => toExCol(r.key)));
        const rows = PERMISSION_ROWS.map(p => [
          p.key,
          PERM_EN_MAP[p.key] || p.key,
          ...roleDefs.map(r => (r.lockedAllTrue ? true : !!(rp[r.key] && rp[r.key][p.key])))
        ]);
        return { headers, rows };
      },
      importRows(records) {
        db.rolePermissions = db.rolePermissions || getDefaultRolePermissions();
        const fromExCol = c => (c === 'EndUser' ? 'End User' : (c === 'WorkshopAdmin' ? 'Workshop Admin' : (c === 'SuperAdmin' ? 'Super Admin' : c)));
        const roleDefs = getRolesList();
        roleDefs.forEach(r => {
          if (!db.rolePermissions[r.key]) db.rolePermissions[r.key] = createDefaultRolePermMap(r.loginScope);
        });
        let count = 0;
        records.forEach(rec => {
          const k = String(rec.Key || '').trim();
          if (!k) return;
          Object.keys(rec).forEach(col => {
            if (!col || col === 'Key' || col === 'PermissionDescription') return;
            const roleKey = fromExCol(String(col).trim());
            if (!roleKey) return;
            if (roleKey === 'Super Admin') {
              db.rolePermissions[roleKey][k] = true;
              return;
            }
            if (!db.rolePermissions[roleKey]) db.rolePermissions[roleKey] = createDefaultRolePermMap('user');
            if (rec[col] !== undefined && rec[col] !== '') {
              db.rolePermissions[roleKey][k] = toBoolVal(rec[col]);
            }
          });
          count++;
        });
        ensureRolesInitialized(db);
        return count;
      }
    },

    // ---- 3. IMPORTANT SUPPORT, SETTINGS & REPORTS ----
    {
      key: 'helpRequests',
      group: 'report',
      sheetName: 'Help_Requests',
      aliases: ['help_requests', 'helprequests', 'help', 'support'],
      enLabel: 'Help & Support Requests',
      label: '❓ सहायता / अनुरोध / सुझाव',
      dated: true,
      restorable: true,
      getRows(bounds) {
        const list = filterListByBounds('helpRequests', db.helpRequests, bounds);
        const headers = ['ID', 'Name', 'Mobile', 'Email', 'Type', 'City', 'Message', 'Status', 'CreatedAt'];
        const rows = list.map(h => [
          h.id || '', h.name || '', h.mobile || '', h.email || '', h.type || 'Help',
          h.city || '', h.message || '', h.status || 'Pending', h.createdAt || ''
        ]);
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('HLP-' + Date.now() + '-' + i)).trim(),
          name: String(rec.Name || '').trim(),
          mobile: String(rec.Mobile || '').trim(),
          email: String(rec.Email || '').trim(),
          type: String(rec.Type || 'Help').trim(),
          city: String(rec.City || '').trim(),
          message: String(rec.Message || '').trim(),
          status: String(rec.Status || 'Pending').trim(),
          createdAt: String(rec.CreatedAt || new Date().toISOString()).trim()
        }));
        const filtered = filterListByBounds('helpRequests', mapped, bounds);
        db.helpRequests = mergeOrReplaceArray(db.helpRequests, filtered, bounds, mode, 'helpRequests', (c, n) => c.id === n.id);
        return filtered.length;
      }
    },
    {
      key: 'settings',
      group: 'report',
      sheetName: 'Company_Settings',
      aliases: ['company_settings', 'settings'],
      enLabel: 'Company Settings',
      label: '⚙️ कंपनी व सिस्टम सेटिंग्स',
      dated: false,
      restorable: true,
      getRows() {
        const s = db.settings || {};
        return {
          headers: ['CompanySupportName', 'WhatsappNumber', 'UpiId', 'EmailScriptUrl', 'SendWelcomeEmail', 'SettingsJSON'],
          rows: [[s.companySupportName || '', s.whatsappNumber || '', s.upiId || '', s.emailScriptUrl || '', !!s.sendWelcomeEmail, JSON.stringify(s)]]
        };
      },
      importRows(records) {
        if (!records.length) return 0;
        const rec = records[0];
        const parsedJson = safeJsonParse(rec.SettingsJSON, null);
        db.settings = Object.assign({}, db.settings || {}, parsedJson || {
          companySupportName: String(rec.CompanySupportName || '').trim(),
          whatsappNumber: String(rec.WhatsappNumber || '').trim(),
          upiId: String(rec.UpiId || '').trim(),
          emailScriptUrl: String(rec.EmailScriptUrl || '').trim(),
          sendWelcomeEmail: toBoolVal(rec.SendWelcomeEmail)
        });
        return 1;
      }
    },
    {
      key: 'followups',
      group: 'report',
      sheetName: 'Member_Followups',
      aliases: ['member_followups', 'followups', 'followup'],
      enLabel: 'Member Follow-up History',
      label: '📞 फॉलोअप व मेंबर एक्टिविटी',
      dated: true,
      restorable: true,
      getRows(bounds) {
        const list = filterListByBounds('followups', db.followups, bounds);
        const headers = ['ID', 'MemberKey', 'Mobile', 'MemberName', 'Date', 'Time', 'Type', 'Outcome', 'NextDate', 'Note', 'FullTranscript', 'DurationSec', 'CreatedBy', 'CreatedAt'];
        const rows = list.map(f => [
          f.id || '', f.memberKey || '', f.mobile || '', f.memberName || '',
          f.date || '', f.time || '', f.type || 'Call', f.outcome || '',
          f.nextDate || '', f.note || '', f.fullTranscript || '', Number(f.callDurationSec) || 0,
          f.createdBy || '', f.createdAt || ''
        ]);
        return { headers, rows };
      },
      importRows(records, bounds, mode) {
        const mapped = records.map((rec, i) => ({
          id: String(rec.ID || ('FU-' + Date.now() + '-' + i)).trim(),
          memberKey: String(rec.MemberKey || String(rec.Mobile || '').replace(/\D/g, '').slice(-10)).trim(),
          mobile: String(rec.Mobile || '').replace(/\D/g, '').slice(-10),
          memberName: String(rec.MemberName || '').trim(),
          date: normalizeExcelDate(rec.Date) || getTodayIsoLocal(),
          time: String(rec.Time || '').trim(),
          type: String(rec.Type || 'Call').trim(),
          outcome: String(rec.Outcome || '').trim(),
          nextDate: normalizeExcelDate(rec.NextDate) || '',
          note: String(rec.Note || '').trim(),
          fullTranscript: String(rec.FullTranscript || '').trim(),
          callDurationSec: Number(rec.DurationSec) || 0,
          createdBy: String(rec.CreatedBy || '').trim(),
          createdAt: String(rec.CreatedAt || new Date().toISOString()).trim()
        }));
        const filtered = filterListByBounds('followups', mapped, bounds);
        db.followups = mergeOrReplaceArray(db.followups, filtered, bounds, mode, 'followups', (c, n) => c.id === n.id);
        return filtered.length;
      }
    },
    {
      key: 'report_workshop',
      group: 'report',
      sheetName: 'Report_Registration_Sales',
      aliases: [],
      enLabel: 'Report: Registration & Sales',
      label: '📋 रिपोर्ट: कुल रजिस्ट्रेशन',
      dated: true,
      reportOnly: true,
      getRows(bounds) {
        const list = filterListByBounds('registrations', db.registrations, bounds);
        return {
          headers: ['RegID', 'RegisteredDate', 'FirmName', 'Name', 'Mobile', 'ClientCity', 'State', 'BusinessType', 'WorkshopID', 'Attendance', 'Purchased', 'FinalAmount', 'PaidAmount', 'BalanceAmount', 'SoftwareInstalled', 'LicenseKey'],
          rows: list.map(r => [r.id, normalizeExcelDate(r.regDate || r.createdAt), r.studio || '', r.name, r.mobile, r.clientCity || '', extractStateFromRecord(r, getWorkshopById(r.workshopId)), r.businessType || '', r.workshopId || 'Direct', r.status, r.purchased ? 'Yes' : 'No', Number(r.finalAmount) || 0, r.paidAmount !== undefined ? Number(r.paidAmount) : (r.purchased ? Number(r.finalAmount) || 0 : 0), Number(r.balanceAmount) || 0, r.purchased ? (r.softwareInstalled ? 'Yes' : 'No') : '', r.licenseKey || ''])
        };
      }
    },
    {
      key: 'report_financial',
      group: 'report',
      sheetName: 'Report_Financial',
      aliases: [],
      enLabel: 'Report: Financial Position',
      label: '💹 रिपोर्ट: फाइनेंशियल पोजीशन',
      dated: true,
      reportOnly: true,
      getRows(bounds) {
        const workshops = filterListByBounds('workshops', sortedWorkshops(db.workshops), bounds);
        return {
          headers: ['WorkshopDate', 'WorkshopCity', 'Mode', 'Registrations', 'Attended', 'SalesCount', 'SalesAmount', 'CollectedAmount', 'Expenses', 'NetBeforeStaff'],
          rows: workshops.map(w => {
            const regs = filterListByBounds('registrations', db.registrations.filter(r => r.workshopId === w.id), bounds);
            const sold = regs.filter(r => r.purchased);
            const salesAmt = sold.reduce((s, r) => s + (Number(r.finalAmount) || 0), 0);
            const collected = sold.reduce((s, r) => s + (r.paidAmount !== undefined ? Number(r.paidAmount) : Number(r.finalAmount) || 0), 0);
            const expAmt = filterListByBounds('expenses', db.expenses.filter(e => e.workshopId === w.id), bounds).reduce((s, e) => s + (Number(e.amount) || 0), 0);
            return [w.date, w.city, w.mode, regs.length, regs.filter(r => r.status === 'Attended').length, sold.length, salesAmt, collected, expAmt, salesAmt - expAmt];
          })
        };
      }
    },
    {
      key: 'report_staff',
      group: 'report',
      sheetName: 'Report_Staff',
      aliases: [],
      enLabel: 'Report: Staff & Payments',
      label: '👷‍♂️ रिपोर्ट: स्टाफ व पेमेंट',
      dated: true,
      reportOnly: true,
      getRows(bounds) {
        const pays = filterListByBounds('staffPayments', db.staffPayments, bounds);
        return {
          headers: ['StaffID', 'Name', 'City', 'Role', 'MonthlySalary', 'PaidInRange', 'Balance'],
          rows: (db.staff || []).map(st => {
            const paid = pays.filter(p => p.staffId === st.id).reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
            const sal = Number(st.salary) || 0;
            return [st.id, st.name, st.city || '', st.role || '', sal, paid, Math.max(0, sal - paid)];
          })
        };
      }
    },
    {
      key: 'report_ledger',
      group: 'report',
      sheetName: 'Report_Ledger',
      aliases: [],
      enLabel: 'Report: Dealer & Promoter Ledger',
      label: '📒 रिपोर्ट: डीलर व प्रमोटर हिसाब',
      dated: true,
      reportOnly: true,
      getRows(bounds) {
        const pays = filterListByBounds('ledger', db.ledger, bounds);
        return {
          headers: ['Date', 'Category', 'PartyName', 'Type', 'Amount', 'Mode', 'Note'],
          rows: pays.map(l => [l.date, l.category, l.partyName, l.type || 'Received', Number(l.amount) || 0, l.mode || '', l.note || ''])
        };
      }
    },
    {
      key: 'report_credentials',
      group: 'report',
      sheetName: 'Report_Credentials',
      aliases: [],
      enLabel: 'Report: Client User ID & PIN List',
      label: '🔑 रिपोर्ट: यूज़र ID व पासवर्ड',
      dated: true,
      reportOnly: true,
      getRows(bounds) {
        const regs = filterListByBounds('registrations', db.registrations, bounds);
        return {
          headers: ['Name', 'Mobile', 'ClientCity', 'Address', 'RegisteredDate', 'WorkshopCity', 'WorkshopDate', 'UserID', 'PIN', 'Email'],
          rows: regs.map(r => [r.name, r.mobile, r.clientCity || '', r.address || '', normalizeExcelDate(r.regDate || r.createdAt), r.city || '', r.date || '', r.userId || r.mobile, r.pin || '', r.email || ''])
        };
      }
    }
  ];

  function triggerBlobDownload(blob, filename) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 1500);
  }

  let activeBackupTab = 'backup';
  let bkRangeMode = 'all';
  let delRangeMode = 'all';
  const bkCheckedKeys = new Set(BACKUP_HEAD_DEFS.map(d => d.key));
  const delCheckedKeys = new Set(['sales', 'registrations', 'tokenBookings', 'ledger', 'expenses', 'staffPayments', 'helpRequests']);

  function exportExcelScope(scope) {
    const bounds = getBackupDateBounds('bk');
    const dateTag = getTodayIsoLocal();
    const rangeTag = bounds.mode === 'all' ? 'All' : (bounds.from + '_to_' + bounds.to).replace(/[^0-9a-zA-Z_-]/g, '');

    const buildWorkbookForDefs = (defs, filePrefix) => {
      const sheets = [];
      const summaryRows = [];
      defs.forEach(def => {
        const { headers, rows } = def.getRows(bounds);
        sheets.push({ name: def.sheetName, headers, rows });
        summaryRows.push([def.enLabel || def.sheetName, def.sheetName, rows.length, def.dated ? bounds.enLabel : 'All (Masters / Settings)']);
      });
      sheets.unshift({
        name: '00_Backup_Summary',
        headers: ['Head', 'SheetName', 'RecordCount', 'DateRangeApplied'],
        rows: [
          ['ExportTimestamp', new Date().toLocaleString('en-IN'), defs.length, bounds.enLabel],
          ...summaryRows
        ]
      });
      const blob = MiniXLSX.buildXlsxBlob(sheets);
      triggerBlobDownload(blob, `${filePrefix} -${rangeTag} -${dateTag}.xlsx`);
      return sheets.length;
    };

    if (scope === 'all') {
      const sheetCnt = buildWorkbookForDefs(BACKUP_HEAD_DEFS, 'AI-POWER-ALBUM-Full-Excel');
      showToast(`✔ पूरा डेटा(${sheetCnt} शीट्स) Excel में डाउनलोड हो गया!`);
      return;
    }

    if (scope === 'selected') {
      const selectedDefs = BACKUP_HEAD_DEFS.filter(d => bkCheckedKeys.has(d.key));
      if (!selectedDefs.length) {
        showToast('कृपया कम से कम एक चेकबॉक्स चुनें।');
        return;
      }
      if (selectedDefs.length === 1) {
        return exportExcelScope(selectedDefs[0].key);
      }
      const sheetCnt = buildWorkbookForDefs(selectedDefs, 'AI-POWER-ALBUM-Selected-Excel');
      showToast(`✔ चयनित ${selectedDefs.length} हेड्स(${sheetCnt} शीट्स) Excel में डाउनलोड हो गए!`);
      return;
    }

    const def = BACKUP_HEAD_DEFS.find(d => d.key === scope);
    if (!def) {
      showToast('अमान्य बैकअप हेड चुना गया।');
      return;
    }
    const { headers, rows } = def.getRows(bounds);
    const blob = MiniXLSX.buildXlsxBlob([{ name: def.sheetName, headers, rows }]);
    triggerBlobDownload(blob, `AI - POWER - ALBUM - ${def.sheetName} -${rangeTag} -${dateTag}.xlsx`);
    showToast(`✔ ${def.label} (${rows.length} रिकॉर्ड) Excel में डाउनलोड हो गया!`);
  }

  function downloadSampleRestoreTemplate() {
    const sampleDb = createDefaultData();
    const origDb = db;
    let blob;
    try {
      db = sampleDb;
      const sheets = BACKUP_HEAD_DEFS.filter(d => !d.reportOnly).map(def => {
        const { headers, rows } = def.getRows({ mode: 'all', from: '', to: '' });
        return { name: def.sheetName, headers, rows: rows.slice(0, 3) };
      });
      sheets.unshift({
        name: '00_Template_Guide',
        headers: ['SheetName', 'Description', 'MandatoryID', 'ImportNotes'],
        rows: BACKUP_HEAD_DEFS.filter(d => !d.reportOnly).map(d => [
          d.sheetName, d.enLabel || d.sheetName, 'Optional ID (auto-generated if blank)', d.dated ? 'Date format: YYYY-MM-DD (e.g. 2026-12-15)' : 'Master data (Date not required)'
        ])
      });
      blob = MiniXLSX.buildXlsxBlob(sheets);
    } finally {
      db = origDb;
    }
    triggerBlobDownload(blob, `AI - POWER - ALBUM - Sample - Restore - Template - ${getTodayIsoLocal()}.xlsx`);
    showToast('✔ आधिकारिक सैंपल रीस्टोर टेम्पलेट (.xlsx) डाउनलोड शुरू!');
  }

  function findHeadDefForSheet(sheetName, selectedScope) {
    if (selectedScope && selectedScope !== 'all') {
      return BACKUP_HEAD_DEFS.find(d => d.key === selectedScope) || null;
    }
    const norm = String(sheetName || '').trim().toLowerCase().replace(/\s+/g, '_');
    return BACKUP_HEAD_DEFS.find(d =>
      !d.reportOnly &&
      (d.sheetName.toLowerCase() === norm || d.key.toLowerCase() === norm || (d.aliases && d.aliases.includes(norm)))
    ) || null;
  }

  async function handleUniversalBackupImport(file) {
    if (!file) return;
    const scope = $('importBackupHeadSelect')?.value || 'all';
    const mode = $('importRestoreModeSelect')?.value || 'merge';
    const bounds = getBackupDateBounds('res');
    const fname = String(file.name || '').toLowerCase();

    if (fname.endsWith('.json')) {
      const text = await file.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        showToast('अमान्य JSON बैकअप फ़ाइल।');
        return;
      }
      if (scope === 'all' && mode === 'replace' && bounds.mode === 'all') {
        askConfirm(
          `क्या आप "${file.name}" से पूरा डेटा(सभी हेड्स) रीस्टोर करना चाहते हैं ? `,
          () => {
            db = migrateDB(parsed);
            saveDB(db);
            applyThemeAndPermissions();
            renderCurrentView();
            flashScreen('save');
            if ($('backupLastImportStatus')) $('backupLastImportStatus').textContent = `✔ अंतिम रीस्टोर: ${file.name} (पूर्ण JSON, All Heads)`;
            showToast('✔ पूरा JSON बैकअप सफलतापूर्वक रीस्टोर हो गया!');
          }
        );
        return;
      }

      const candidateHeads = scope === 'all'
        ? BACKUP_HEAD_DEFS.filter(d => !d.reportOnly)
        : BACKUP_HEAD_DEFS.filter(d => d.key === scope && !d.reportOnly);

      const matchedHeads = candidateHeads.filter(d => {
        if (d.key === 'sales') return Array.isArray(parsed.registrations) && parsed.registrations.some(r => r.purchased);
        if (d.key === 'pricing') return !!(parsed.pricing || parsed.workshopPricing);
        return parsed[d.key] !== undefined;
      });

      askConfirm(
        `JSON रीस्टोर प्रीव्यू: \n• फ़ाइल: ${file.name} \n• स्कोप: ${scope === 'all' ? 'सभी हेड्स' : scope} \n• डेट रेंज: ${bounds.label} \n• मोड: ${mode === 'merge' ? 'Smart Merge' : 'Replace'} \n• मिलने वाले हेड: ${matchedHeads.length} \n\nक्या आगे बढ़ें ? `,
        () => {
          let totalApplied = 0;
          matchedHeads.forEach(def => {
            if (def.key === 'sales') {
              const inc = filterListByBounds('sales', (parsed.registrations || []).filter(r => r.purchased), bounds);
              if (mode === 'replace') {
                db.registrations = db.registrations.filter(r => !r.purchased || (bounds.mode !== 'all' && !dateMatchesBounds(getRecordIsoDate('sales', r), bounds))).concat(inc);
              } else {
                inc.forEach(item => {
                  const idx = db.registrations.findIndex(x => (item.id && x.id === item.id) || (item.mobile && x.mobile === item.mobile));
                  if (idx >= 0) db.registrations[idx] = Object.assign({}, db.registrations[idx], item);
                  else db.registrations.push(item);
                });
              }
              totalApplied += inc.length;
            } else if (def.key === 'pricing') {
              if (parsed.pricing) db.pricing = Object.assign({}, db.pricing || {}, parsed.pricing);
              if (parsed.workshopPricing) db.workshopPricing = mode === 'replace' ? parsed.workshopPricing : Object.assign({}, db.workshopPricing || {}, parsed.workshopPricing);
              totalApplied += 1;
            } else if (def.key === 'settings') {
              if (parsed.settings) db.settings = Object.assign({}, db.settings || {}, parsed.settings);
              totalApplied += 1;
            } else if (def.key === 'rolePermissions') {
              if (parsed.rolePermissions) db.rolePermissions = Object.assign({}, db.rolePermissions || {}, parsed.rolePermissions);
              totalApplied += 1;
            } else if (Array.isArray(parsed[def.key])) {
              const inc = def.dated ? filterListByBounds(def.key, parsed[def.key], bounds) : parsed[def.key];
              db[def.key] = mergeOrReplaceArray(db[def.key], inc, bounds, mode, def.dated ? def.key : null, (c, n) => c.id === n.id);
              totalApplied += inc.length;
            }
          });
          db = migrateDB(db);
          saveDB(db);
          applyThemeAndPermissions();
          renderCurrentView();
          flashScreen('save');
          if ($('backupLastImportStatus')) $('backupLastImportStatus').textContent = `✔ रीस्टोर पूर्ण: ${file.name} (${totalApplied} रिकॉर्ड, ${bounds.label})`;
          showToast(`✔ ${totalApplied} रिकॉर्ड सफलतापूर्वक रीस्टोर हुए!`);
        }
      );
      return;
    }

    let sheetsMap;
    try {
      if (fname.endsWith('.csv')) {
        if (scope === 'all') {
          showToast('CSV फ़ाइल के लिए कृपया ऊपर "किस हेड का डेटा रीस्टोर करना है?" में कोई एक हेड चुनें (या .xlsx उपयोग करें)।');
          return;
        }
        sheetsMap = MiniXLSX.parseCsvText(await file.text());
      } else {
        sheetsMap = await MiniXLSX.parseXlsxBuffer(await file.arrayBuffer());
      }
    } catch (err) {
      console.error(err);
      showToast('फ़ाइल पढ़ने में त्रुटि: ' + (err && err.message ? err.message : 'कृपया वैध .xlsx / .json फ़ाइल चुनें।'));
      return;
    }

    const sheetEntries = Object.entries(sheetsMap);
    const importTasks = [];

    if (scope !== 'all') {
      const targetDef = BACKUP_HEAD_DEFS.find(d => d.key === scope && !d.reportOnly);
      if (!targetDef) {
        showToast('चुना गया हेड रीस्टोर योग्य नहीं है।');
        return;
      }
      const matchedEntry =
        sheetEntries.find(([sName]) => {
          const norm = sName.trim().toLowerCase().replace(/\s+/g, '_');
          return norm === targetDef.sheetName.toLowerCase() || norm === targetDef.key.toLowerCase() || (targetDef.aliases && targetDef.aliases.includes(norm));
        }) || (sheetEntries.length === 1 ? sheetEntries[0] : null);

      if (matchedEntry) {
        importTasks.push({ def: targetDef, sheetName: matchedEntry[0], records: matchedEntry[1].records || [] });
      }
    } else {
      sheetEntries.forEach(([sName, sData]) => {
        let def = findHeadDefForSheet(sName, 'all');
        if (!def && Array.isArray(sData.headers)) {
          const hLow = sData.headers.map(h => String(h || '').toLowerCase());
          if ((hLow.includes('whatsapp number') || hLow.includes('mobile') || hLow.includes('mobile number')) && (hLow.includes('name') || hLow.includes('full name'))) {
            def = BACKUP_HEAD_DEFS.find(d => d.key === 'registrations') || null;
          }
        }
        if (def && !def.reportOnly) {
          importTasks.push({ def, sheetName: sName, records: sData.records || [] });
        }
      });
    }

    if (!importTasks.length) {
      showToast('फ़ाइल में चुने गए हेड से मेल खाती कोई शीट या डेटा नहीं मिला।');
      return;
    }

    const totalRowsFound = importTasks.reduce((s, t) => s + t.records.length, 0);
    const headSummary = importTasks.map(t => `${t.def.label}: ${t.records.length} `).slice(0, 6).join(', ') + (importTasks.length > 6 ? `(+${importTasks.length - 6} और)` : '');
    askConfirm(
      `Excel रीस्टोर कन्फर्मेशन: \n• फ़ाइल: ${file.name} \n• शीट्स: ${importTasks.length} (कुल ${totalRowsFound} पंक्तियाँ) \n• डेट रेंज फ़िल्टर: ${bounds.label} \n• मोड: ${mode === 'merge' ? 'Smart Merge' : 'Replace'} \n• विवरण: ${headSummary} `,
      () => {
        let applied = 0;
        importTasks.forEach(t => {
          if (typeof t.def.importRows === 'function') {
            applied += t.def.importRows(t.records, bounds, mode);
          }
        });
        db = migrateDB(db);
        saveDB(db);
        applyThemeAndPermissions();
        renderCurrentView();
        flashScreen('save');
        const msg = `✔ Excel रीस्टोर पूर्ण: ${importTasks.length} हेड, ${applied} रिकॉर्ड(${bounds.label})`;
        if ($('backupLastImportStatus')) $('backupLastImportStatus').textContent = msg;
        showToast(msg);
      }
    );
  }

  function getMaintenanceSnapshot() {
    try {
      const raw = localStorage.getItem(MAINT_SNAPSHOT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function turnOnMaintenanceMode() {
    const existing = getMaintenanceSnapshot();
    if (existing) {
      showToast('मेंटेनेंस मोड पहले से सक्रिय है।');
      return;
    }
    askConfirm(
      '🔧 क्या आप Maintenance & Sandbox Mode चालू करना चाहते हैं?\n\nइससे वर्तमान पूरा डेटाबेस एक सुरक्षित स्नैपशॉट में सेव हो जाएगा ताकि आप बेझिझक टेस्टिंग या डेटा क्लीनअप कर सकें।',
      () => {
        const snap = {
          createdAt: new Date().toISOString(),
          dbSnapshot: JSON.parse(JSON.stringify(db))
        };
        localStorage.setItem(MAINT_SNAPSHOT_KEY, JSON.stringify(snap));
        renderMaintenanceTab();
        flashScreen('save');
        showToast('✔ Maintenance Mode चालू! सुरक्षित स्नैपशॉट सेव कर लिया गया।');
      }
    );
  }

  function turnOffAndRestoreMaintenance() {
    const snap = getMaintenanceSnapshot();
    if (!snap || !snap.dbSnapshot) {
      showToast('कोई सक्रिय मेंटेनेंस स्नैपशॉट नहीं मिला।');
      return;
    }
    askConfirm(
      `↩️ क्या आप सैंडबॉक्स टेस्टिंग समाप्त करके ${new Date(snap.createdAt).toLocaleString('en-IN')} का मूल स्नैपशॉट डेटा वापस लाना चाहते हैं ?\n\nअस्थायी टेस्ट एंट्री हट जाएंगी और मूल रिकॉर्ड लौट आएंगे।`,
      () => {
        db = migrateDB(snap.dbSnapshot);
        db.settings = db.settings || {};
        db.settings.lastMaintRestoreAt = new Date().toISOString();
        saveDB(db);
        localStorage.removeItem(MAINT_SNAPSHOT_KEY);
        applyThemeAndPermissions();
        renderCurrentView();
        flashScreen('save');
        showToast('✔ मूल डेटाबेस स्नैपशॉट से सफलतापूर्वक रीस्टोर हो गया!');
      }
    );
  }

  function commitAndExitMaintenance() {
    const snap = getMaintenanceSnapshot();
    if (!snap) return;
    askConfirm(
      '⚡ क्या आप वर्तमान लाइव डेटा को पक्का रखकर मेंटेनेंस स्नैपशॉट हटाना चाहते हैं? (स्नैपशॉट वापस रीस्टोर नहीं होगा)',
      () => {
        localStorage.removeItem(MAINT_SNAPSHOT_KEY);
        renderMaintenanceTab();
        flashScreen('edit');
        showToast('✔ वर्तमान बदलाव पक्के हो गए और मेंटेनेंस मोड बंद कर दिया गया।');
      }
    );
  }

  function renderMaintenanceTab() {
    const snap = getMaintenanceSnapshot();
    const isSandbox = !!(snap && snap.dbSnapshot);
    const badge = $('maintStatusBadge');
    const readyBox = $('maintReadyBox');
    if (badge) {
      badge.className = 'maint-pill-badge' + (isSandbox ? ' sandbox-on' : '');
      badge.textContent = isSandbox ? '🛠️ SANDBOX / MAINTENANCE ACTIVE' : '● NORMAL LIVE MODE';
    }
    if (readyBox) readyBox.classList.toggle('sandbox-active', isSandbox);

    if ($('maintReadyTitle')) {
      $('maintReadyTitle').textContent = isSandbox
        ? '⚠️ Maintenance / Sandbox Mode सक्रिय है (लाइव बदलाव टेस्ट हो रहे हैं)'
        : '✔ Live System Ready for Maintenance Mode';
    }
    if ($('maintLastSnapLabel')) {
      if (isSandbox) {
        $('maintLastSnapLabel').textContent = 'स्नैपशॉट बनाया गया: ' + new Date(snap.createdAt).toLocaleString('en-IN');
      } else if (db.settings && db.settings.lastMaintRestoreAt) {
        $('maintLastSnapLabel').textContent = 'अंतिम रीस्टोर: ' + new Date(db.settings.lastMaintRestoreAt).toLocaleString('en-IN');
      } else {
        $('maintLastSnapLabel').textContent = 'अभी तक कोई स्नैपशॉट रीस्टोर नहीं';
      }
    }

    const wsCnt = (db.workshops || []).length;
    const regCnt = (db.registrations || []).length;
    const saleCnt = (db.registrations || []).filter(r => r.purchased).length;
    const ledCnt = (db.ledger || []).length;
    const expCnt = (db.expenses || []).length;
    const stfCnt = (db.staff || []).length + (db.staffPayments || []).length;
    const dlrCnt = (db.dealers || []).length + (db.developers || []).length + (db.partners || []).length;
    const totalCnt = wsCnt + regCnt + (db.tokenBookings || []).length + ledCnt + expCnt + stfCnt + dlrCnt + (db.helpRequests || []).length;

    if ($('maintKpiGrid')) {
      $('maintKpiGrid').innerHTML = `
            <div class="bk-maint-kpi"><strong>${wsCnt}</strong><span>WORKSHOPS / CLASS</span></div>
          <div class="bk-maint-kpi"><strong>${regCnt}</strong><span>REGISTRATIONS</span></div>
          <div class="bk-maint-kpi"><strong>${saleCnt}</strong><span>SOFTWARE SALES</span></div>
          <div class="bk-maint-kpi"><strong>${ledCnt}</strong><span>MONEY / LEDGER</span></div>
          <div class="bk-maint-kpi"><strong>${expCnt}</strong><span>EXPENSES</span></div>
          <div class="bk-maint-kpi"><strong>${stfCnt}</strong><span>STAFF &amp; PAYS</span></div>
          <div class="bk-maint-kpi"><strong>${dlrCnt}</strong><span>DEALERS / DEV / PROMOTER</span></div>
          <div class="bk-maint-kpi total"><strong>${totalCnt}</strong><span>TOTAL LIVE RECORDS</span></div>
          `;
    }

    if ($('maintCtaDesc')) {
      $('maintCtaDesc').innerHTML = isSandbox
        ? '<strong>टेस्टिंग पूरी हो गई?</strong> आप एक क्लिक में पहले वाला सारा सुरक्षित डेटा वापस ला सकते हैं या वर्तमान टेस्ट डेटा को पक्का कर सकते हैं।'
        : '<strong>Start Maintenance Mode (Create Local Safe Snapshot):</strong> यह आपके पूरे वर्तमान डेटा की एक सुरक्षित प्रति बनाकर सैंडबॉक्स चालू करेगा।';
    }
    if ($('maintCtaButtons')) {
      $('maintCtaButtons').innerHTML = isSandbox
        ? `<button type="button" id="maintRestoreSnapBtn" class="bk-cta-btn green">↩️ Turn OFF &amp; Restore Original Snapshot</button>
            <button type="button" id="maintCommitExitBtn" class="bk-cta-btn amber-soft">⚡ बदलाव पक्का रखें और बाहर निकलें</button>`
        : `<button type="button" id="maintStartBtn" class="bk-cta-btn navy-solid" style="background:#0284c7;">🔧 Turn ON Maintenance Mode</button>`;
    }
  }

  function renderCheckboxGrid(defs, selectedSet, bounds, includeQuickDl, gridMode) {
    return defs.map(def => {
      const checked = selectedSet.has(def.key);
      const { rows } = def.getRows(bounds);
      const cnt = rows.length;
      return `<label class="bk-check-item ${checked ? '' : 'unchecked'}">
          <span class="bk-check-left">
            <input type="checkbox" data-${gridMode}chk="${esc(def.key)}" ${checked ? 'checked' : ''} />
            <span class="bk-check-title">${esc(def.label)}</span>
          </span>
          <span class="bk-check-right">
            <span class="bk-count-pill ${cnt === 0 ? 'zero' : ''}">${cnt}</span>
            ${includeQuickDl ? `<button type="button" class="bk-mini-dl-btn" data-export-excel="${esc(def.key)}" title="इस एक हेड का अलग .xlsx डाउनलोड करें">↓</button>` : ''}
          </span>
        </label>`;
    }).join('');
  }

  function renderExcelBackupTab() {
    const boundsAllFy = computeRangeBounds('fy');
    const boundsMonth = computeRangeBounds('this_month');
    if ($('bkFyLabel')) $('bkFyLabel').textContent = boundsAllFy.label.replace(/\s*\(.*\)/, '');
    if ($('bkMonthLabel')) $('bkMonthLabel').textContent = `${fmtDateIN(boundsMonth.from)} to ${fmtDateIN(boundsMonth.to)} `;

    document.querySelectorAll('#bkRangePills [data-bkrange]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-bkrange') === bkRangeMode);
    });
    if ($('bkCustomDateWrap')) $('bkCustomDateWrap').classList.toggle('hidden', bkRangeMode !== 'custom');

    const bounds = getBackupDateBounds('bk');
    if ($('bkCheckTxGrid')) {
      $('bkCheckTxGrid').innerHTML = renderCheckboxGrid(BACKUP_HEAD_DEFS.filter(d => d.group === 'tx'), bkCheckedKeys, bounds, true, 'bk');
    }
    if ($('bkCheckMasterGrid')) {
      $('bkCheckMasterGrid').innerHTML = renderCheckboxGrid(
        BACKUP_HEAD_DEFS.filter(d => d.group === 'master' || d.key === 'helpRequests' || d.key === 'settings'),
        bkCheckedKeys,
        bounds,
        true,
        'bk'
      );
    }
    if ($('bkCheckReportGrid')) {
      $('bkCheckReportGrid').innerHTML = renderCheckboxGrid(
        BACKUP_HEAD_DEFS.filter(d => d.group === 'report' && d.reportOnly),
        bkCheckedKeys,
        bounds,
        true,
        'bk'
      );
    }

    if ($('exportSelectedExcelBtn')) {
      $('exportSelectedExcelBtn').textContent = `📗 Download Multi - Sheet Excel Backup(.xlsx — ${bkCheckedKeys.size} हेड्स)`;
    }
  }

  function renderExcelRestoreTab() {
    if ($('resCustomDateWrap')) {
      $('resCustomDateWrap').classList.toggle('hidden', ($('resDateRangeMode')?.value || 'all') !== 'custom');
    }
  }

  function getSelectiveDeleteCountForKey(key, bounds) {
    if (key === 'sales') return filterListByBounds('sales', (db.registrations || []).filter(r => r.purchased), bounds).length;
    if (key === 'registrations') return filterListByBounds('registrations', db.registrations, bounds).length;
    if (key === 'pricing') return 1 + Object.keys(db.workshopPricing || {}).length;
    if (key === 'rolePermissions') return PERMISSION_ROWS.length;
    if (key === 'settings') return 1;
    const def = BACKUP_HEAD_DEFS.find(d => d.key === key);
    return def ? def.getRows(bounds).rows.length : 0;
  }

  function renderSelectiveDeleteTab() {
    const boundsFy = computeRangeBounds('fy');
    const boundsMo = computeRangeBounds('this_month');
    if ($('delFyLabel')) $('delFyLabel').textContent = boundsFy.label.replace(/\s*\(.*\)/, '');
    if ($('delMonthLabel')) $('delMonthLabel').textContent = `${fmtDateIN(boundsMo.from)} to ${fmtDateIN(boundsMo.to)} `;

    document.querySelectorAll('#delRangePills [data-delrange]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-delrange') === delRangeMode);
    });
    if ($('delCustomDateWrap')) $('delCustomDateWrap').classList.toggle('hidden', delRangeMode !== 'custom');

    const bounds = getBackupDateBounds('del');
    const txDefs = BACKUP_HEAD_DEFS.filter(d => d.group === 'tx');
    const masterSupportDefs = BACKUP_HEAD_DEFS.filter(d => (d.group === 'master' || d.key === 'helpRequests' || d.key === 'settings') && !d.reportOnly);

    if ($('delCheckTxGrid')) {
      $('delCheckTxGrid').innerHTML = renderCheckboxGrid(txDefs, delCheckedKeys, bounds, false, 'del');
    }
    if ($('delCheckMasterGrid')) {
      $('delCheckMasterGrid').innerHTML = renderCheckboxGrid(masterSupportDefs, delCheckedKeys, bounds, false, 'del');
    }

    let totalRecs = 0;
    delCheckedKeys.forEach(k => {
      if (k === 'sales' && delCheckedKeys.has('registrations')) return; // avoid double counting registrations + sales
      totalRecs += getSelectiveDeleteCountForKey(k, bounds);
    });
    if ($('deleteSelectedDataBtn')) {
      $('deleteSelectedDataBtn').textContent = `🗑️ Delete Selected Data(${totalRecs} Records)`;
    }
  }

  function renderCompanyProfileTab() {
    const s = db.settings || {};
    if ($('setCompanySupportName')) $('setCompanySupportName').value = s.companySupportName || '';
    if ($('setWhatsappNumber')) $('setWhatsappNumber').value = s.whatsappNumber || '';
    if ($('setCompanyUpiId')) $('setCompanyUpiId').value = s.upiId || '9111999801@ybl';
    if ($('setCompanyCityAddress')) $('setCompanyCityAddress').value = s.companyAddress || 'Bilaspur (C.G.)';
    if ($('setCompanyTagline')) $('setCompanyTagline').value = s.companyTagline || 'अब घंटों का काम होगा सिर्फ ONE CLICK में!';
    if ($('setEmailScriptUrl')) $('setEmailScriptUrl').value = s.emailScriptUrl || '';
    if ($('setSendWelcomeEmail')) $('setSendWelcomeEmail').checked = !!s.sendWelcomeEmail;
    const customMainSrc = typeof s.dashboardBannerDataUrl === 'string' ? s.dashboardBannerDataUrl.trim() : '';
    const customSideSrc = typeof s.dashboardSideBannerDataUrl === 'string' ? s.dashboardSideBannerDataUrl.trim() : '';
    const customEventSrc = typeof s.dashboardEventBannerDataUrl === 'string' ? s.dashboardEventBannerDataUrl.trim() : '';
    const styleVal = s.dashboardBannerStyle === 'single' ? 'single' : 'two_panel';
    if ($('setDashBannerStyle')) $('setDashBannerStyle').value = styleVal;
    if ($('setDashBannerPreview')) $('setDashBannerPreview').src = customMainSrc || DEFAULT_DASH_BANNER_SRC;
    if ($('setDashSideBannerPreview')) $('setDashSideBannerPreview').src = customSideSrc || DEFAULT_DASH_SIDE_BANNER_SRC;
    if ($('setDashEventBannerPreview')) $('setDashEventBannerPreview').src = customEventSrc || DEFAULT_DASH_EVENT_BANNER_SRC;
    if ($('setDashEventBannerEnabled')) $('setDashEventBannerEnabled').checked = s.dashboardEventBannerEnabled !== false;
    if ($('setDashBannerFile')) $('setDashBannerFile').value = '';
    if ($('setDashSideBannerFile')) $('setDashSideBannerFile').value = '';
    if ($('setDashEventBannerFile')) $('setDashEventBannerFile').value = '';
    if ($('setDashBannerStatusNote')) {
      const customCount = (customMainSrc ? 1 : 0) + (customSideSrc ? 1 : 0) + (customEventSrc ? 1 : 0);
      $('setDashBannerStatusNote').textContent = customCount
        ? `✔ कस्टम बैनर सेव है (${customCount} अपलोड) — डिफ़ॉल्ट वापस लाने के लिए रीसेट दबाएं`
        : 'वर्तमान: डिफ़ॉल्ट बैनर (AI POWER ALBUM + ESSY & FAST + इवेंट बैनर)';
    }
  }

  function executeSelectiveDeletion() {
    if (!delCheckedKeys.size) {
      showToast('कृपया डिलीट करने के लिए कम से कम एक हेड चुनें।');
      return;
    }
    const bounds = getBackupDateBounds('del');
    const doRollover = !!($('delRolloverCheck') && $('delRolloverCheck').checked);
    let totalRecs = 0;
    const summaryLines = [];
    delCheckedKeys.forEach(k => {
      if (k === 'sales' && delCheckedKeys.has('registrations')) return;
      const cnt = getSelectiveDeleteCountForKey(k, bounds);
      totalRecs += cnt;
      const def = BACKUP_HEAD_DEFS.find(d => d.key === k);
      if (cnt > 0 && def) summaryLines.push(`• ${def.label}: ${cnt} `);
    });

    if (totalRecs === 0) {
      showToast('चयनित हेड्स और दिनांक सीमा में डिलीट करने के लिए कोई रिकॉर्ड नहीं मिला।');
      return;
    }

    askConfirm(
      `⚠️ सेलेक्टिव डिलीट कन्फर्मेशन(${bounds.label}): \n${summaryLines.join('\n')} \n\nकुल ${totalRecs} रिकॉर्ड स्थायी रूप से हट जाएंगे। क्या आगे बढ़ें ? `,
      () => {
        let rolloverCreated = 0;

        if (delCheckedKeys.has('registrations')) {
          db.registrations = bounds.mode === 'all'
            ? []
            : (db.registrations || []).filter(r => !dateMatchesBounds(getRecordIsoDate('registrations', r), bounds));
        } else if (delCheckedKeys.has('sales')) {
          db.registrations = (db.registrations || []).map(r => {
            if (r.purchased && dateMatchesBounds(getRecordIsoDate('sales', r), bounds)) {
              return Object.assign({}, r, {
                purchased: false,
                finalAmount: 0,
                paidAmount: 0,
                balanceAmount: 0,
                payMode: '',
                utrNo: '',
                dealerId: '',
                commissionAmount: 0,
                licenseKey: '',
                installmentSchedule: []
              });
            }
            return r;
          });
        }

        if (delCheckedKeys.has('tokenBookings')) {
          db.tokenBookings = bounds.mode === 'all'
            ? []
            : (db.tokenBookings || []).filter(b => !dateMatchesBounds(getRecordIsoDate('tokenBookings', b), bounds));
        }

        if (delCheckedKeys.has('ledger')) {
          const toDelete = filterListByBounds('ledger', db.ledger || [], bounds);
          const kept = bounds.mode === 'all'
            ? []
            : (db.ledger || []).filter(l => !dateMatchesBounds(getRecordIsoDate('ledger', l), bounds));
          if (doRollover && toDelete.length) {
            const partyMap = {};
            toDelete.forEach(l => {
              const pKey = `${l.category || 'Dealer'}::${l.partyId || l.partyName} `;
              if (!partyMap[pKey]) {
                partyMap[pKey] = { category: l.category || 'Dealer', partyId: l.partyId || '', partyName: l.partyName || '', net: 0 };
              }
              const amt = Number(l.amount) || 0;
              partyMap[pKey].net += (l.type === 'Received' ? amt : -amt);
            });
            const rollDate = bounds.to || getTodayIsoLocal();
            Object.values(partyMap).forEach((p, idx) => {
              if (p.net !== 0) {
                kept.push({
                  id: 'LED-ROLL-' + Date.now() + '-' + idx,
                  category: p.category,
                  partyId: p.partyId,
                  partyName: p.partyName,
                  type: p.net > 0 ? 'Received' : 'Paid',
                  amount: Math.abs(p.net),
                  date: rollDate,
                  mode: 'Opening Rollover',
                  note: `ऑटो बैलेंस रोलओवर(${bounds.label})`
                });
                rolloverCreated++;
              }
            });
          }
          db.ledger = kept;
        }

        ['expenses', 'staffPayments', 'workshops', 'helpRequests'].forEach(k => {
          if (delCheckedKeys.has(k)) {
            db[k] = bounds.mode === 'all'
              ? []
              : (db[k] || []).filter(item => !dateMatchesBounds(getRecordIsoDate(k, item), bounds));
          }
        });

        ['categories', 'expenseHeads', 'dealers', 'developers', 'partners', 'staff'].forEach(k => {
          if (delCheckedKeys.has(k)) db[k] = [];
        });

        if (delCheckedKeys.has('pricing')) {
          db.pricing = createDefaultData().pricing;
          db.workshopPricing = {};
        }
        if (delCheckedKeys.has('rolePermissions')) {
          db.rolePermissions = getDefaultRolePermissions();
        }
        if (delCheckedKeys.has('settings')) {
          db.settings = createDefaultData().settings;
        }
        if (delCheckedKeys.has('admins')) {
          // Keep default admin/admin123 to prevent locking user out
          db.admins = [{ id: 'ADM-1', name: 'मुख्य एडमिन (SD ALBUM)', userId: 'admin', password: 'admin123', role: 'Admin', city: 'Bilaspur' }];
        }

        db = migrateDB(db);
        saveDB(db);
        applyThemeAndPermissions();
        renderCurrentView();
        flashScreen('delete');
        showToast(
          rolloverCreated > 0
            ? `✔ ${totalRecs} रिकॉर्ड डिलीट हुए व ${rolloverCreated} पार्टी Opening Balance रोलओवर सुरक्षित रखे गए।`
            : `✔ चयनित ${totalRecs} रिकॉर्ड सफलतापूर्वक डिलीट हो गए।`
        );
      }
    );
  }

  function switchBackupModuleTab(tabName) {
    activeBackupTab = tabName || 'backup';
    document.querySelectorAll('#backupModuleTabs [data-bktab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-bktab') === activeBackupTab);
    });
    ['maintenance', 'backup', 'restore', 'delete', 'profile'].forEach(t => {
      $('bkTab-' + t)?.classList.toggle('hidden', t !== activeBackupTab);
    });
    if (activeBackupTab === 'maintenance') renderMaintenanceTab();
    else if (activeBackupTab === 'backup') renderExcelBackupTab();
    else if (activeBackupTab === 'restore') renderExcelRestoreTab();
    else if (activeBackupTab === 'delete') renderSelectiveDeleteTab();
    else if (activeBackupTab === 'profile') renderCompanyProfileTab();
  }

  function renderBackupSettingsView() {
    switchBackupModuleTab(activeBackupTab);
  }

  function renderLoginView() {
    if ($('forgotCompanyContactText')) {
      $('forgotCompanyContactText').textContent =
        db.settings.companySupportName + ' — WhatsApp: +' + db.settings.whatsappNumber;
    }
  }

  function exportCsv(kind) {
    let headers = [];
    let rows = [];
    let filename = 'export.csv';

    if (kind === 'members') {
      const allRows = getMemberMasterRowsWithStats();
      const filtered = getFilteredMemberMasterRows(allRows);
      headers = ['MemberID', 'Name', 'Mobile', 'PIN', 'Studio', 'Address', 'City', 'State', 'Email', 'BusinessType', 'DataSource', 'SourceDetail', 'RegularClient', 'Workshops', 'Purchased', 'Status', 'Note'];
      rows = filtered.map(m => [
        m.id, m.name, m.mobile, m.pin, m.studio || '', m.address || '', m.clientCity || '', m.stateNorm || '', m.email || '',
        m.businessType || '', m.sourceLabel || m.dataSource || '', m.sourceDetail || '', m.isRegularClient ? 'Yes' : 'NO', m.wsCount, m.purchased ? 'Yes' : 'NO', m.status || 'Active', m.note || ''
      ]);
      filename = 'party-master.csv';
    } else if (kind === 'customer_master') {
      const allRows = getMemberMasterRowsWithStats();
      const filtered = getFilteredCustomerMasterRows(allRows, activeCustomerMasterTab);
      const activeMeta = CUSTOMER_CATEGORY_META[activeCustomerMasterTab] || CUSTOMER_CATEGORY_META.regular;
      headers = ['MemberID', 'SubTitle', 'Name', 'Mobile', 'Studio', 'City', 'State', 'Address', 'DataSource', 'SourceDetail', 'Workshops', 'Purchased', 'Note'];
      rows = filtered.map(m => [
        m.id, activeMeta.subTitle, m.name, m.mobile, m.studio || '', m.clientCity || '', m.stateNorm || '', m.address || '',
        m.sourceLabel || m.dataSource || '', m.sourceDetail || '', m.wsCount, m.purchased ? 'Yes' : 'NO', m.note || ''
      ]);
      filename = `customer-master-${activeCustomerMasterTab}.csv`;
    } else if (kind === 'workshop') {
      const rankMap = getWorkshopRegRankMap(db.registrations);
      const attRankMap = getWorkshopAttRankMap(db.registrations);
      headers = ['RegID', 'RegisteredDate', 'RegisteredTime', 'RegOrder', 'First5Discount', 'FirmName', 'Name', 'Mobile', 'ClientCity', 'State', 'Type', 'WorkshopID', 'WorkshopDate', 'Attendance', 'AttendanceTime', 'AttOrder', 'First5EarlyAttendance', 'SoftwarePurchase', 'BookingAmount', 'PaidAmount', 'DueAmount', 'SoftwareInstall', 'LicenseKey'];
      rows = getFilteredWorkshopReportRows(null, rankMap, attRankMap).map(r => {
        const sched = Array.isArray(r.installmentSchedule) ? r.installmentSchedule : [];
        const schedPaid = sched.reduce((s, inst) => s + (inst && inst.paid ? (Number(inst.amount) || 0) : 0), 0);
        const totPaid = r.paidAmount !== undefined ? Number(r.paidAmount) || 0 : (r.purchased ? Number(r.finalAmount) || 0 : 0);
        const bookAmt = r.purchased ? Math.max(0, totPaid - schedPaid) : 0;
        const rk = rankMap[r.id];
        const tInfo = (rk && rk.info) || getRegTimestampInfo(r);
        const attInfo = r.checkinAt ? getAttTimestampInfo(r) : null;
        const attRk = attRankMap[r.id];
        return [
          r.id, tInfo.isoDate || normalizeExcelDate(r.regDate || r.createdAt), tInfo.time12, rk ? `#${rk.rank}/${rk.total}` : '', (rk && rk.isEarlyEligible) ? `Yes (Top ${rk.earlyLimit})` : 'NO',
          r.studio || '', r.name, r.mobile,
          r.clientCity || r.city || '', extractStateFromRecord(r, getWorkshopById(r.workshopId)),
          r.businessType || '', r.workshopId || 'Direct', r.date || '', r.status || 'Registered',
          (attInfo && attInfo.hasTime) ? attInfo.time12 : '', attRk ? `#${attRk.rank}/${attRk.total}` : '', (attRk && attRk.isEarlyEligible) ? `Yes (Early #${attRk.rank})` : 'NO',
          r.purchased ? 'Yes' : 'NO', r.purchased ? Math.round(bookAmt) : '',
          r.purchased ? Math.round(totPaid) : '', r.purchased ? Math.round(Number(r.balanceAmount) || 0) : '',
          r.purchased ? (r.softwareInstalled ? 'Yes' : 'NO') : '', r.licenseKey || ''
        ];
      });
      filename = 'registration-sales-report.csv';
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

    // Header Actions: Centered Share Bar (Copy Link, Direct WhatsApp Share, Web Share)
    const getClientSharePayload = () => {
      const cleanUrl = window.location.href.split('#')[0] + '#dashboard';
      const inviteText =
        `✨ AI POWER ALBUM — फोटो सिलेक्शन, फिनिशिंग, कलर करेक्शन व AI एल्बम डिज़ाइनिंग सॉफ्टवेयर वर्कशॉप! ✨\n` +
        `👉 सिर्फ One Click में घंटों का काम मिनटों में!\n` +
        `🎓 लाइव वर्कशॉप व मास्टर क्लास में निःशुल्क रजिस्ट्रेशन के लिए अभी जुड़ें:\n${cleanUrl}\n` +
        `— ${(db.settings && db.settings.companySupportName) || 'ANSH COLOR LAB, Bilaspur - SD ALBUM'}`;
      return { cleanUrl, inviteText };
    };

    $('copyClientLinkBtn')?.addEventListener('click', () => {
      const { cleanUrl } = getClientSharePayload();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cleanUrl).then(() => showToast('✔ क्लाइंट लिंक कॉपी हो गया! कृपया अपने दोस्तों व साथियों को शेयर करें।'));
      } else {
        showToast('लिंक: ' + cleanUrl, 5000);
      }
    });

    $('shareClientWhatsappBtn')?.addEventListener('click', () => {
      const { inviteText } = getClientSharePayload();
      window.open('https://wa.me/?text=' + encodeURIComponent(inviteText), '_blank');
    });

    $('headerAuthBtn')?.addEventListener('click', () => {
      if (session) {
        saveSession(null);
        db = loadDB();
        applyThemeAndPermissions();
        navigateTo(getHomeViewForCurrentSession());
        showToast('आप सफलतापूर्वक लॉगआउट हो गए हैं।');
      } else {
        navigateTo('login');
      }
    });
    $('sidebarTopAuthBtn')?.addEventListener('click', () => {
      navigateTo('login');
    });
    const logoutHandler = () => {
      saveSession(null);
      db = loadDB();
      applyThemeAndPermissions();
      navigateTo(getHomeViewForCurrentSession());
      showToast('लॉगआउट सफल।');
    };
    $('sidebarBottomLogoutBtn')?.addEventListener('click', logoutHandler);
    $('euLogoutBtn')?.addEventListener('click', logoutHandler);
    $('dlrLogoutBtn')?.addEventListener('click', logoutHandler);

    // Carousel Controls + Manual Hide/Show for Admin & Dealer
    $('slidePrevBtn')?.addEventListener('click', () => showSlide(currentSlideIdx - 1));
    $('slideNextBtn')?.addEventListener('click', () => showSlide(currentSlideIdx + 1));
    $('hideDashCarouselBtn')?.addEventListener('click', () => {
      if (!session || !isPrivilegedDeskRole(session.role)) return;
      if (!db.settings) db.settings = {};
      if (!db.settings.carouselManualHidden || typeof db.settings.carouselManualHidden !== 'object') {
        db.settings.carouselManualHidden = { Admin: false, Dealer: false };
      }
      db.settings.carouselManualHidden[session.role] = true;
      saveDB();
      syncDashCarouselVisibility();
      showToast('स्लाइड कंटेंट हाइड किया गया — जरूरत होने पर ऊपर से वापस शो करें।');
    });
    $('showDashCarouselBtn')?.addEventListener('click', () => {
      if (!session || !isPrivilegedDeskRole(session.role)) return;
      if (!db.settings) db.settings = {};
      if (!db.settings.carouselManualHidden || typeof db.settings.carouselManualHidden !== 'object') {
        db.settings.carouselManualHidden = { Admin: false, Dealer: false };
      }
      db.settings.carouselManualHidden[session.role] = false;
      saveDB();
      syncDashCarouselVisibility();
      showToast('✔ स्लाइड कंटेंट वापस शो हो गया।');
    });
    $('slidePlayPauseBtn')?.addEventListener('click', () => {
      slidePlaying = !slidePlaying;
      $('slidePlayPauseBtn').textContent = slidePlaying ? '⏸ रोकें' : '▶ चलाएं';
      if (slidePlaying) startCarouselTimer();
      else clearInterval(slideInterval);
    });
    document.querySelectorAll('#dashSlideTabs [data-slide]').forEach(btn => {
      btn.addEventListener('click', () => showSlide(Number(btn.getAttribute('data-slide'))));
    });

    // Workshop List Filters (delegated so dynamic category pills work)
    $('wsTimelineFilterPills')?.addEventListener('click', e => {
      const btn = e.target instanceof Element ? e.target.closest('[data-ws-timeline]') : null;
      if (!btn) return;
      wsTimelineFilter = btn.getAttribute('data-ws-timeline') || 'upcoming';
      renderWorkshopsView();
    });
    $('wsCategoryFilterPills')?.addEventListener('click', e => {
      const btn = e.target instanceof Element ? e.target.closest('[data-ws-filter]') : null;
      if (!btn) return;
      wsListFilter = btn.getAttribute('data-ws-filter') || 'all';
      renderWorkshopsView();
    });
    $('wsOrganizerFilter')?.addEventListener('change', renderWorkshopsView);
    $('wsCityFilter')?.addEventListener('change', renderWorkshopsView);

    // Registration Form Cascades, Validation & Submit
    $('regMobile')?.addEventListener('input', validateMobileLive);
    $('regMobile')?.addEventListener('blur', validateMobileLive);
    $('regenPinBtn')?.addEventListener('click', () => {
      if ($('regAutoPinPreview')) $('regAutoPinPreview').value = gen4DigitPin();
    });
    $('regBizOtherChk')?.addEventListener('change', () => {
      const isOn = !!$('regBizOtherChk')?.checked;
      $('regBizOtherWrap')?.classList.toggle('hidden', !isOn);
      if (isOn) $('regBizOtherText')?.focus();
      else if ($('regBizOtherText')) $('regBizOtherText').value = '';
    });
    $('regMode')?.addEventListener('change', () => syncRegistrationDropdowns(null));
    $('regWorkshopCity')?.addEventListener('change', () => {
      syncRegistrationDropdowns(null);
      validateMobileLive();
    });
    $('regDate')?.addEventListener('change', () => {
      syncRegistrationDropdowns(null);
      validateMobileLive();
    });
    $('regTime')?.addEventListener('change', () => {
      updateSelectedWorkshopSummary();
      validateMobileLive();
    });
    $('regQuickPassToggleBtn')?.addEventListener('click', () => {
      const box = $('regQuickPassLookupBox');
      if (!box) return;
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) $('regQuickPassMobile')?.focus();
    });
    $('regQuickPassFindBtn')?.addEventListener('click', async () => {
      const mob = String($('regQuickPassMobile')?.value || '').replace(/\D/g, '').slice(0, 10);
      const msg = $('regQuickPassMsg');
      if (mob.length !== 10) {
        if (msg) {
          msg.style.color = '#b91c1c';
          msg.textContent = '⚠️ कृपया 10 अंकों का रजिस्टर्ड मोबाइल नंबर लिखें।';
        }
        return;
      }
      await syncCloudRecordsForMobile(mob);
      const reg = findRegByMobileForCheckin(mob) || (db.registrations || []).find(r => String(r.mobile || '').trim() === mob);
      if (!reg) {
        if (msg) {
          msg.style.color = '#b91c1c';
          msg.textContent = '❌ यह नंबर किसी वर्कशॉप में रजिस्टर्ड नहीं मिला। नीचे फॉर्म भरकर रजिस्ट्रेशन करें।';
        }
        if ($('regMobile')) {
          $('regMobile').value = mob;
          validateMobileLive();
        }
        return;
      }
      if (msg) {
        msg.style.color = '#15803d';
        msg.textContent = `✔ पास मिल गया: ${reg.name} (${reg.city}) — ई-पास खुल रहा है...`;
      }
      openPassModal(reg.id);
    });
    $('attToggleQrScanBtn')?.addEventListener('click', startAttendanceQrScanner);
    $('attCloseQrScanBtn')?.addEventListener('click', () => {
      stopAttendanceQrScanner();
      $('attQrScannerBox')?.classList.add('hidden');
    });
    $('attQrManualSubmitBtn')?.addEventListener('click', () => {
      const v = ($('attQrManualInput')?.value || '').trim();
      if (v && markAttendanceFromQrText(v) && $('attQrManualInput')) {
        $('attQrManualInput').value = '';
      }
    });
    $('attQrManualInput')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('attQrManualSubmitBtn')?.click();
      }
    });
    $('clientRegistrationForm')?.addEventListener('submit', handleRegistrationSubmit);
    $('refreshRegFormBtn')?.addEventListener('click', () => {
      $('clientRegistrationForm')?.reset();
      _lastDupPopupMobile = '';
      _lastPrefilledRepeatMobile = '';
      if ($('regMobileDupWarn')) {
        $('regMobileDupWarn').className = 'inline-dup-warn hidden';
        $('regMobileDupWarn').innerHTML = '';
      }
      $('regBizOtherWrap')?.classList.add('hidden');
      if ($('regBizOtherText')) $('regBizOtherText').value = '';
      $('regBookNoticeBanner')?.classList.add('hidden');
      if ($('regUserIdDisplay')) $('regUserIdDisplay').value = '';
      if ($('regAutoPinPreview')) $('regAutoPinPreview').value = gen4DigitPin();
      activePassRegId = null;
      renderLastSuccessCreds();
      syncRegSystemDate();
      syncRegistrationView(null);
      $('regMobile')?.focus();
      showToast('✔ ऑनलाइन रजिस्ट्रेशन फॉर्म का डेटा साफ़ (रिफ्रेश) हो गया।');
    });

    // Help / Request Form (Mobile-First Auto-Fill + Direct Admin Dashboard Dispatch)
    let _lastHelpAutoMob = '';
    async function autofillHelpByMobile(rawVal) {
      const inp = $('helpMobile');
      const mob = String(rawVal !== undefined ? rawVal : (inp ? inp.value : '')).replace(/\D/g, '').slice(0, 10);
      if (inp && inp.value !== mob) inp.value = mob;
      const hintEl = $('helpMobileLookupHint');
      if (mob.length < 10) {
        _lastHelpAutoMob = '';
        if (hintEl) {
          hintEl.classList.add('hidden');
          hintEl.textContent = '';
        }
        return;
      }
      if (!_cloudFullPublicColsLoaded && !_queriedMobilesCache[mob]) {
        await syncCloudRecordsForMobile(mob);
      }
      const party = findPartyByLookup(mob);
      const regRec = findRegByMobileForCheckin(mob) || findRegByMobile(mob);
      const foundName = (party && party.name) || (regRec && regRec.name) || '';
      const foundCity = (party && party.city) || (regRec && (regRec.clientCity || regRec.city)) || '';
      if (foundName || foundCity) {
        if ($('helpName') && (!_lastHelpAutoMob || _lastHelpAutoMob !== mob || !$('helpName').value.trim())) {
          if (foundName) $('helpName').value = foundName;
        }
        if ($('helpCity') && (!_lastHelpAutoMob || _lastHelpAutoMob !== mob || !$('helpCity').value.trim())) {
          if (foundCity) $('helpCity').value = foundCity;
        }
        _lastHelpAutoMob = mob;
        if (hintEl) {
          hintEl.style.color = '#15803d';
          hintEl.textContent = `✔ रजिस्टर्ड विवरण ऑटो-भरा गया: ${foundName || '-'}${foundCity ? ' (' + foundCity + ')' : ''} — अब नीचे विषय व संदेश चुनकर भेजें।`;
          hintEl.classList.remove('hidden');
        }
      } else if (hintEl) {
        _lastHelpAutoMob = mob;
        hintEl.style.color = '#b45309';
        hintEl.textContent = 'ℹ️ नया नंबर: कृपया ऊपर नाम व शहर लिखकर नीचे विषय व संदेश भेजें।';
        hintEl.classList.remove('hidden');
      }
      renderHelpView();
    }

    function submitHelpRequestFromForm(channelLabel) {
      const mobile = String($('helpMobile')?.value || '').replace(/\D/g, '');
      const name = ($('helpName')?.value || '').trim();
      const city = ($('helpCity')?.value || '').trim();
      const type = $('helpType')?.value || 'सहायता';
      const message = ($('helpMessage')?.value || '').trim();

      if (mobile.length !== 10) {
        showToast('कृपया पहले 10 अंकों का सही मोबाइल नंबर दर्ज करें।');
        $('helpMobile')?.focus();
        return false;
      }
      if (!name) {
        showToast('कृपया आपका नाम दर्ज करें।');
        $('helpName')?.focus();
        return false;
      }
      if (!city) {
        showToast('कृपया आपका शहर दर्ज करें।');
        $('helpCity')?.focus();
        return false;
      }
      if (!message) {
        showToast('कृपया अपना संदेश / विवरण लिखें।');
        $('helpMessage')?.focus();
        return false;
      }

      const nowIso = new Date().toISOString();
      const hlpId = (session && isAdminOrSuper(session.role))
        ? nextId('HLP', db.helpRequests)
        : ('HLP-' + Date.now().toString().slice(-6) + String(Math.floor(10 + Math.random() * 90)));

      db.helpRequests.push({
        id: hlpId,
        name,
        mobile,
        type,
        city,
        message,
        channel: channelLabel || 'Portal Help Form',
        status: 'Pending',
        createdAt: nowIso,
        updatedAt: nowIso
      });
      saveDB();
      $('helpSuggestionForm')?.reset();
      _lastHelpAutoMob = '';
      if ($('helpMobileLookupHint')) $('helpMobileLookupHint').classList.add('hidden');
      renderHelpView();
      renderAdminDashInbox();
      flashScreen('save');
      showToast(
        channelLabel === 'Admin Dashboard Direct'
          ? '✔ आपका अनुरोध सीधे कंपनी के एडमिन डैशबोर्ड पर भेज दिया गया है!'
          : '✔ आपका अनुरोध/सुझाव सफलतापूर्वक दर्ज हो गया।'
      );
      return true;
    }

    $('helpMobile')?.addEventListener('input', () => autofillHelpByMobile());
    $('helpMobile')?.addEventListener('change', () => autofillHelpByMobile());
    $('helpSuggestionForm')?.addEventListener('submit', e => {
      e.preventDefault();
      submitHelpRequestFromForm('Portal Help Form');
    });
    $('helpSendToAdminDashBtn')?.addEventListener('click', () => {
      submitHelpRequestFromForm('Admin Dashboard Direct');
    });
    $('helpWhatsappBtn')?.addEventListener('click', () => {
      const msg = encodeURIComponent(
        `सहायता अनुरोध (${$('helpType')?.value || 'Support'}):\nमोबाइल: ${$('helpMobile')?.value || '-'}\nनाम: ${$('helpName')?.value || '-'}\nशहर: ${$('helpCity')?.value || '-'}\nसंदेश: ${$('helpMessage')?.value || ''}`
      );
      window.open('https://wa.me/' + db.settings.whatsappNumber + '?text=' + msg, '_blank');
    });

    // Attendance Geo Check-in & Inline Unregistered Registration
    $('geoCheckinBtn')?.addEventListener('click', () => performGeoCheckin(false));
    $('geoSimulateBtn')?.addEventListener('click', () => performGeoCheckin(true));
    $('geoCheckinMobile')?.addEventListener('input', () => {
      const val = ($('geoCheckinMobile')?.value || '').replace(/\D/g, '').slice(0, 10);
      if ($('geoCheckinMobile') && $('geoCheckinMobile').value !== val) $('geoCheckinMobile').value = val;
      if ($('attUnregMobile') && $('attUnregMobile').value !== val) hideAttUnregQuickBox();
    });
    $('geoCheckinMobile')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        performGeoCheckin(false);
      }
    });
    $('attUnregQuickForm')?.addEventListener('submit', handleAttUnregQuickSubmit);
    $('attUnregCancelBtn')?.addEventListener('click', hideAttUnregQuickBox);
    $('geoModalRetryBtn')?.addEventListener('click', () => {
      $('geoStatusModal')?.classList.add('hidden');
      $('geoCheckinMobile')?.focus();
    });
    $('attWorkshopSelect')?.addEventListener('change', renderAttendanceTable);
    $('attSearchInput')?.addEventListener('input', renderAttendanceTable);

    // Confirm Action Modal Buttons
    const closeConfirm = () => {
      _confirmCallback = null;
      $('confirmActionModal')?.classList.add('hidden');
    };
    $('confirmActionCloseBtn')?.addEventListener('click', closeConfirm);
    $('confirmActionCancelBtn')?.addEventListener('click', closeConfirm);
    $('confirmActionOkBtn')?.addEventListener('click', () => {
      const cb = _confirmCallback;
      closeConfirm();
      if (typeof cb === 'function') cb();
    });

    // Modals Close & Submit
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mId = btn.getAttribute('data-close-modal');
        if (mId === 'fuRecordingModal') closeFuRecordingModal();
        else $(mId)?.classList.add('hidden');
      });
    });
    $('fuRecordingModal')?.addEventListener('click', e => {
      if (e.target && e.target.id === 'fuRecordingModal') closeFuRecordingModal();
    });
    $('fuRecCopyBtn')?.addEventListener('click', async () => {
      const txt = ($('fuRecFullTextBox')?.textContent || '').trim();
      if (!txt || txt === '-') return;
      try {
        await navigator.clipboard.writeText(txt);
        showToast('✔ पूरी बातचीत का टेक्स्ट कॉपी हो गया!');
      } catch (e) {
        showToast('कॉपी करने के लिए टेक्स्ट चुनकर Ctrl+C दबाएं।');
      }
    });
    $('fuRecEditBtn')?.addEventListener('click', () => {
      const id = _fuActiveModalLogId;
      closeFuRecordingModal();
      if (id) loadFollowupLogIntoEditForm(id);
    });
    $('passPrintBtn')?.addEventListener('click', () => window.print());
    $('passDownloadImgBtn')?.addEventListener('click', () => {
      if (activePassRegId) handleShareOrDownloadPass(activePassRegId, 'download');
    });
    $('passWhatsappBtn')?.addEventListener('click', () => {
      if (activePassRegId) handleShareOrDownloadPass(activePassRegId, 'whatsapp');
    });

    $('rescheduleForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const reg = db.registrations.find(r => r.id === $('reschedRegId').value);
      const targetWs = getWorkshopById($('reschedTargetWs').value);
      if (!reg || !targetWs) return;
      const actionMode = getSelectedRadio('reschedActionMode') || 'repeat';
      const noteText = ($('reschedNote')?.value || '').trim();

      if (actionMode === 'repeat') {
        if (findRegByMobileAndWorkshop(reg.mobile, targetWs.id)) {
          showToast('⚠️ यह मेंबर पहले से इस चयनित वर्कशॉप (' + targetWs.city + ') में दर्ज है।', 4000);
          return;
        }
        const repeatRec = {
          id: nextId('REG', db.registrations),
          name: reg.name || '',
          mobile: reg.mobile || '',
          clientCity: reg.clientCity || '',
          state: reg.state || '',
          address: reg.address || '',
          email: reg.email || '',
          studio: reg.studio || '',
          businessType: reg.businessType || '',
          businessTypes: reg.businessTypes ? reg.businessTypes.slice() : [],
          businessOther: reg.businessOther || '',
          workshopId: targetWs.id,
          categoryId: targetWs.categoryId || (getWorkshopCategory(targetWs)?.id || ''),
          mode: targetWs.mode,
          city: targetWs.city,
          date: targetWs.date,
          time: targetWs.time,
          userId: reg.userId || reg.mobile,
          pin: reg.pin || gen4DigitPin(),
          status: 'Registered',
          attendanceMethod: '',
          checkinAt: '',
          purchased: false,
          softwareInstalled: false,
          finalAmount: 0,
          payMode: '',
          dealerId: reg.dealerId || (isDealerPartnerSession() ? session.id : ''),
          commissionAmount: 0,
          licenseKey: '',
          rescheduledFrom: '',
          note: noteText || ('रिपीट मेंबर (' + reg.city + ' के बाद नया बैच)'),
          regDate: getTodayIsoLocal(),
          createdAt: new Date().toISOString()
        };
        db.registrations.push(repeatRec);
        saveDB();
        $('rescheduleModal')?.classList.add('hidden');
        renderCurrentView();
        flashScreen('save');
        showToast('✔ मेंबर को नए बैच (' + targetWs.city + ') में Repeat Visit के रूप में जोड़ दिया गया!');
        return;
      }

      reg.rescheduledFrom = reg.city + ' (' + fmtDateIN(reg.date) + ')';
      reg.workshopId = targetWs.id;
      reg.mode = targetWs.mode;
      reg.city = targetWs.city;
      reg.date = targetWs.date;
      reg.time = targetWs.time;
      reg.status = 'Rescheduled';
      reg.note = noteText;
      saveDB();
      $('rescheduleModal')?.classList.add('hidden');
      renderCurrentView();
      flashScreen('edit');
      showToast('✔ क्लाइंट को नई वर्कशॉप में सफलतापूर्वक शिफ्ट किया गया।');
    });

    $('purchItemId')?.addEventListener('change', () => syncPurchaseModalPreview(true));
    $('purchApplyWorkshopOffer')?.addEventListener('change', () => syncPurchaseModalPreview(true));
    document.querySelectorAll('input[name="purchBonusChoice"]').forEach(r => {
      r.addEventListener('change', () => syncPurchaseModalPreview(true));
    });
    $('purchDealerId')?.addEventListener('change', () => syncPurchaseModalPreview(false));
    $('purchFinalAmount')?.addEventListener('input', () => syncPurchaseModalPreview(false));
    ['purchAllowInst', 'purchInstCount', 'purchInstDuration', 'purchFirstPayAmount'].forEach(id => {
      $(id)?.addEventListener('input', () => syncPurchaseModalPreview(false));
      $(id)?.addEventListener('change', () => syncPurchaseModalPreview(false));
    });

    $('purchaseForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const reg = db.registrations.find(r => r.id === $('purchRegId').value);
      if (!reg) return;
      const chosenItem = getItemById($('purchItemId')?.value);
      const amt = Number($('purchFinalAmount').value) || 0;
      const allowInst = !!$('purchAllowInst')?.checked;
      const instCnt = Number($('purchInstCount')?.value) || 2;
      const instDur = Number($('purchInstDuration')?.value) || 30;
      const firstPay = allowInst ? Number($('purchFirstPayAmount')?.value) || 0 : amt;
      const schedInfo = computeInstallmentSchedule(amt, firstPay, allowInst, instCnt, instDur, getTodayIsoLocal());
      const dlrId = $('purchDealerId').value || '';
      const bonus = getSelectedRadio('purchBonusChoice');
      reg.itemId = chosenItem.id;
      reg.itemName = chosenItem.name;
      reg.purchased = true;
      reg.finalAmount = amt;
      reg.paidAmount = schedInfo.upfront;
      reg.balanceAmount = schedInfo.balance;
      reg.allowInstallment = allowInst;
      reg.installmentCount = schedInfo.count;
      reg.installmentDurationDays = schedInfo.durationDays;
      reg.installmentSchedule = schedInfo.schedule;
      reg.payMode = $('purchPayMode').value;
      reg.dealerId = dlrId;
      reg.commissionAmount = computeDealerCommission(dlrId, amt);
      reg.licenseKey = $('purchLicenseKey').value.trim();
      reg.offerAppliedSummary =
        ($('purchApplyWorkshopOffer')?.checked ? 'ऑफर 2 + ' : '') +
        (bonus === 'early_entry' ? 'ऑफर 3 (फर्स्ट एंट्री)' : bonus === 'first_booking' ? 'ऑफर 4 (फर्स्ट बुकिंग)' : 'ऑफर 1 स्टैंडर्ड');
      saveDB();
      $('purchaseModal')?.classList.add('hidden');
      renderCurrentView();
      showToast(schedInfo.balance > 0 ? `✔ सेल व ${schedInfo.schedule.length} किस्तें दर्ज हो गईं।` : '✔ सॉफ्टवेयर लाइसेंस सेल सफलतापूर्वक दर्ज हो गई।');
    });

    // Direct Sale View Form
    $('dsRegId')?.addEventListener('change', () => syncDirectSalePricing('auto'));
    $('dsItemId')?.addEventListener('change', () => syncDirectSalePricing('auto'));
    $('dsDealerId')?.addEventListener('change', () => syncDirectSalePricing(false));
    $('dsApplyOffer')?.addEventListener('change', () => syncDirectSalePricing(true));
    ['dsAmount', 'dsAllowInst', 'dsInstCount', 'dsInstDuration', 'dsFirstPayAmount'].forEach(id => {
      $(id)?.addEventListener('input', () => syncDirectSalePricing(false));
      $(id)?.addEventListener('change', () => syncDirectSalePricing(false));
    });
    document.querySelectorAll('input[name="dsBonusChoice"]').forEach(r => {
      r.addEventListener('change', () => syncDirectSalePricing(true));
    });
    $('resetDirectSaleBtn')?.addEventListener('click', resetDirectSaleForm);
    $('directSaleForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editSaleRegId')?.value || '').trim();
      const targetId = editId || $('dsRegId').value;
      const reg = db.registrations.find(r => r.id === targetId);
      if (!reg) {
        showToast('कृपया वैध ग्राहक चुनें।');
        return;
      }
      const chosenItem = getItemById($('dsItemId')?.value);
      const amt = Number($('dsAmount').value) || 0;
      const allowInst = !!$('dsAllowInst')?.checked;
      const instCnt = Number($('dsInstCount')?.value) || 2;
      const instDur = Number($('dsInstDuration')?.value) || 30;
      const firstPay = allowInst ? Number($('dsFirstPayAmount')?.value) || 0 : amt;
      const schedInfo = computeInstallmentSchedule(amt, firstPay, allowInst, instCnt, instDur, reg.saleDate || getTodayIsoLocal());
      const dlrId = $('dsDealerId').value || '';
      const bonus = getSelectedRadio('dsBonusChoice');

      const applySaleUpdate = () => {
        reg.itemId = chosenItem.id;
        reg.itemName = chosenItem.name;
        reg.purchased = true;
        reg.finalAmount = amt;
        reg.paidAmount = schedInfo.upfront;
        reg.balanceAmount = schedInfo.balance;
        reg.allowInstallment = allowInst;
        reg.installmentCount = schedInfo.count;
        reg.installmentDurationDays = schedInfo.durationDays;
        reg.installmentSchedule = schedInfo.schedule;
        reg.payMode = $('dsPayMode').value;
        reg.dealerId = dlrId;
        reg.commissionAmount = computeDealerCommission(dlrId, amt);
        reg.licenseKey = $('dsLicenseKey').value.trim();
        reg.offerAppliedSummary =
          ($('dsApplyOffer')?.checked ? 'ऑफर 2 + ' : '') +
          (bonus === 'early_entry' ? 'ऑफर 3 (फर्स्ट एंट्री)' : bonus === 'first_booking' ? 'ऑफर 4 (फर्स्ट बुकिंग)' : 'ऑफर 1 स्टैंडर्ड');
        saveDB();
        resetDirectSaleForm();
      };

      if (editId) {
        askConfirm(`क्या आप ${reg.name} की सॉफ्टवेयर सेल (${reg.id}) में किए गए बदलाव अपडेट करना चाहते हैं?`, () => {
          applySaleUpdate();
          flashScreen('edit');
          showToast('✔ सॉफ्टवेयर सेल सफलतापूर्वक अपडेट हो गई!');
        });
        return;
      }

      applySaleUpdate();
      flashScreen('save');
      showToast(schedInfo.balance > 0 ? `✔ डायरेक्ट सेल व ${schedInfo.schedule.length} किस्तें दर्ज हो गईं।` : '✔ डायरेक्ट लाइसेंस सेल दर्ज हो गई।');
    });

    // Money Received / Paid Form
    $('mtxCategory')?.addEventListener('change', populateLedgerParties);
    $('resetMoneyTxFormBtn')?.addEventListener('click', resetMoneyTxForm);
    $('moneyTxForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editMoneyTxId')?.value || '').trim();
      const sel = $('mtxPartyId');
      const partyName = sel && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex].textContent : 'सामान्य';
      const payload = {
        category: $('mtxCategory').value,
        partyId: sel ? sel.value : 'GENERAL',
        partyName,
        type: $('mtxType').value,
        amount: Number($('mtxAmount').value) || 0,
        date: $('mtxDate').value,
        mode: $('mtxMode').value,
        note: $('mtxNote').value.trim()
      };

      if (editId) {
        askConfirm(`क्या आप लेनदेन एंट्री (${editId}) में किए गए बदलाव सेव करना चाहते हैं?`, () => {
          const idx = (db.ledger || []).findIndex(x => x.id === editId);
          if (idx >= 0) {
            db.ledger[idx] = Object.assign({}, db.ledger[idx], payload);
            saveDB();
            resetMoneyTxForm();
            renderTxReceivedView();
            flashScreen('edit');
            showToast('✔ लेनदेन एंट्री सफलतापूर्वक अपडेट हो गई!');
          }
        });
        return;
      }

      db.ledger.push(Object.assign({ id: nextId('LED', db.ledger) }, payload));
      saveDB();
      resetMoneyTxForm();
      renderTxReceivedView();
      flashScreen('save');
      showToast('✔ लेनदेन खाते में सेव हो गया।');
    });

    // Expense Entry Form
    $('resetExpFormBtn')?.addEventListener('click', resetExpenseForm);
    $('adminExpenseEntryForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editExpenseId')?.value || '').trim();
      const payload = {
        workshopId: $('expWorkshopId').value,
        headId: $('expHeadId').value,
        amount: Number($('expAmount').value) || 0,
        date: $('expDate').value,
        paidBy: $('expPaidBy').value,
        note: $('expNote').value.trim()
      };
      if (editId) {
        askConfirm(`क्या आप खर्चा एंट्री (${editId}) में किए गए बदलाव अपडेट करना चाहते हैं?`, () => {
          const idx = (db.expenses || []).findIndex(x => x.id === editId);
          if (idx >= 0) {
            db.expenses[idx] = Object.assign({}, db.expenses[idx], payload);
            saveDB();
            resetExpenseForm();
            renderTxExpenseView();
            flashScreen('edit');
            showToast('✔ खर्चा एंट्री सफलतापूर्वक अपडेट हो गई!');
          }
        });
        return;
      }
      db.expenses.push(Object.assign({ id: nextId('EXP', db.expenses) }, payload));
      saveDB();
      resetExpenseForm();
      renderTxExpenseView();
      flashScreen('save');
      showToast('✔ वर्कशॉप खर्च दर्ज हो गया।');
    });

    // Staff Payment Form
    $('resetStaffPayFormBtn')?.addEventListener('click', resetStaffPayForm);
    $('staffPaymentForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editStaffPayId')?.value || '').trim();
      const payload = {
        staffId: $('spStaffId').value,
        type: $('spType').value,
        amount: Number($('spAmount').value) || 0,
        date: $('spDate').value,
        mode: $('spMode').value,
        note: $('spNote').value.trim()
      };
      if (editId) {
        askConfirm(`क्या आप स्टाफ पेमेंट (${editId}) में किए गए बदलाव अपडेट करना चाहते हैं?`, () => {
          const idx = (db.staffPayments || []).findIndex(x => x.id === editId);
          if (idx >= 0) {
            db.staffPayments[idx] = Object.assign({}, db.staffPayments[idx], payload);
            saveDB();
            resetStaffPayForm();
            renderTxStaffView();
            flashScreen('edit');
            showToast('✔ स्टाफ पेमेंट सफलतापूर्वक अपडेट हो गया!');
          }
        });
        return;
      }
      db.staffPayments.push(Object.assign({ id: nextId('SP', db.staffPayments) }, payload));
      saveDB();
      resetStaffPayForm();
      renderTxStaffView();
      flashScreen('save');
      showToast('✔ स्टाफ भुगतान सेव हो गया।');
    });

    // Admin Workshop Master Form (Decimal + DMS e.g. 22°3'58" N 81°41'5" E)
    function parseLatLngSmart(rawStr) {
      const s = String(rawStr || '').trim();
      const dmsRe = /(\d+(?:\.\d+)?)\s*[°]\s*(\d+(?:\.\d+)?)\s*[′']\s*(\d+(?:\.\d+)?)\s*[″"]?\s*([NSEW])/gi;
      const dmsMatches = [];
      let dm;
      while ((dm = dmsRe.exec(s)) !== null) {
        let dec = Number(dm[1]) + (Number(dm[2]) / 60) + (Number(dm[3]) / 3600);
        const hemi = dm[4].toUpperCase();
        if (hemi === 'S' || hemi === 'W') dec = -dec;
        dmsMatches.push(dec.toFixed(6));
      }
      if (dmsMatches.length >= 2) {
        return [dmsMatches[0], dmsMatches[1]];
      }
      const decMatch = s.match(/(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)/);
      if (decMatch) {
        return [decMatch[1], decMatch[2]];
      }
      return null;
    }
    const handleLatLngPaste = () => {
      const parsed = parseLatLngSmart($('wsLatLngPaste')?.value);
      if (parsed) {
        if ($('wsLat')) $('wsLat').value = parsed[0];
        if ($('wsLng')) $('wsLng').value = parsed[1];
        showToast(`✔ Coordinates ऑटो-फिल हो गए: ${parsed[0]}, ${parsed[1]}`);
      }
    };
    $('wsLatLngPaste')?.addEventListener('change', handleLatLngPaste);
    $('wsLatLngPaste')?.addEventListener('blur', handleLatLngPaste);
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
    // Admin Category Master Form (Create & Edit, NO system Online/Offline dropdown)
    $('resetCatFormBtn')?.addEventListener('click', () => {
      $('adminCategoryForm')?.reset();
      if ($('editCatId')) $('editCatId').value = '';
      if ($('catFormHeading')) $('catFormHeading').textContent = 'नई वर्कशॉप / ऑनलाइन क्लास कैटेगरी जोड़ें';
      $('resetCatFormBtn')?.classList.add('hidden');
      if ($('catEnabled')) $('catEnabled').checked = true;
      if ($('catAllowDev')) $('catAllowDev').checked = true;
      if ($('catAllowDealer')) $('catAllowDealer').checked = true;
    });
    $('adminCategoryForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editCatId')?.value || '').trim();
      const name = ($('catName')?.value || '').trim();
      const typeLabel = ($('catTypeLabel')?.value || '').trim();
      if (!name) return;
      const existingCat = editId ? (db.categories || []).find(c => c.id === editId) : null;
      const derivedMode = inferModeFromLabel(typeLabel + ' ' + name, existingCat ? existingCat.mode : 'Online');
      const saveCat = () => {
        const rec = {
          id: editId || nextId('CAT', db.categories),
          name,
          mode: derivedMode,
          typeLabel,
          enabled: !!$('catEnabled').checked,
          allowDeveloper: !!$('catAllowDev').checked,
          allowDealer: !!$('catAllowDealer').checked
        };
        if (editId) {
          const idx = (db.categories || []).findIndex(c => c.id === editId);
          if (idx >= 0) db.categories[idx] = rec;
        } else {
          db.categories.push(rec);
        }
        saveDB();
        $('resetCatFormBtn')?.click();
        renderAdminCategoryView();
        flashScreen('edit');
        showToast(editId ? '✔ कैटेगरी व माध्यम सफलतापूर्वक अपडेट हो गया।' : '✔ नई वर्कशॉप कैटेगरी जुड़ गई।');
      };
      if (editId) {
        askConfirm(`क्या आप कैटेगरी "${name}"${typeLabel ? ' (माध्यम: ' + typeLabel + ')' : ''} के बदलाव सेव करना चाहते हैं?`, saveCat);
      } else {
        saveCat();
      }
    });

    $('wsCategoryId')?.addEventListener('change', syncWorkshopCategoryCompat);
    $('wsOrganizerType')?.addEventListener('change', () => {
      syncWorkshopOrganizerDealerUI(true);
      syncWorkshopCategoryCompat();
    });
    $('wsOrganizerDealerId')?.addEventListener('change', () => syncWorkshopOrganizerDealerUI(true));
    $('wsOrganizerDeveloperId')?.addEventListener('change', () => syncWorkshopOrganizerDealerUI(true));

    $('resetWsFormBtn')?.addEventListener('click', () => {
      $('adminWorkshopForm')?.reset();
      $('editWsId').value = '';
      $('wsFormHeading').textContent = 'नया वर्कशॉप / मास्टर क्लास जोड़ें';
      $('resetWsFormBtn')?.classList.add('hidden');
      $('wsFormErrorBanner')?.classList.add('hidden');
      syncWorkshopCategoryCompat();
      syncWorkshopOrganizerDealerUI(true);
    });
    $('adminWorkshopForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const errBox = $('wsFormErrorBanner');
      const showWsFormErr = (msg, focusEl) => {
        if (errBox) {
          errBox.textContent = '⚠️ ' + msg;
          errBox.classList.remove('hidden');
        }
        showToast('⚠️ ' + msg);
        if (focusEl && typeof focusEl.focus === 'function') {
          focusEl.focus();
          focusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };
      if (errBox) errBox.classList.add('hidden');

      const editId = $('editWsId').value.trim();
      const catId = $('wsCategoryId')?.value || '';
      const chosenCat = (db.categories || []).find(c => c.id === catId) || null;
      const orgType = $('wsOrganizerType')?.value || 'Developer';
      const organizerName = ($('wsOrganizerName')?.value || '').trim();
      const contactNo = ($('wsContactNo')?.value || '').trim();
      const title = ($('wsTitle')?.value || '').trim();
      const city = ($('wsCity')?.value || '').trim();
      const venue = ($('wsVenue')?.value || '').trim();
      const dateVal = ($('wsDate')?.value || '').trim();
      const timeVal = ($('wsTime')?.value || '').trim();
      const capVal = Number($('wsCapacity')?.value);
      const radiusRaw = ($('wsRadius')?.value || '').trim();
      const radiusVal = radiusRaw ? Number(radiusRaw) : 250;

      if (!catId || !chosenCat) return showWsFormErr('कृपया वर्कशॉप कैटेगरी चुनें।', $('wsCategoryId'));
      if (!organizerName) return showWsFormErr('कृपया आयोजक / डीलर / इंचार्ज का नाम भरें।', $('wsOrganizerName'));
      if (!contactNo) return showWsFormErr('कृपया संपर्क नंबर भरें।', $('wsContactNo'));
      if (!title) return showWsFormErr('कृपया वर्कशॉप / क्लास का शीर्षक भरें।', $('wsTitle'));
      if (!city) return showWsFormErr('कृपया शहर / प्लेटफॉर्म भरें।', $('wsCity'));
      if (!venue) return showWsFormErr('कृपया हॉल का पता / मीटिंग लिंक भरें।', $('wsVenue'));
      if (!dateVal) return showWsFormErr('कृपया दिनांक चुनें।', $('wsDate'));
      if (!timeVal) return showWsFormErr('कृपया समय भरें (जैसे: 11:00 AM - 03:00 PM)।', $('wsTime'));
      if (!capVal || capVal < 1) return showWsFormErr('कृपया सीट क्षमता कम से कम 1 भरें।', $('wsCapacity'));
      if (radiusRaw && radiusVal < 50) return showWsFormErr('अनुमत उपस्थिति दायरा कम से कम 50 मीटर या खाली रखें।', $('wsRadius'));

      const saveWs = (autoEnableCat) => {
        if (autoEnableCat && chosenCat) {
          chosenCat.enabled = true;
          if (orgType === 'Dealer') chosenCat.allowDealer = true;
          else chosenCat.allowDeveloper = true;
        }
        const rec = {
          id: editId || nextId('WS', db.workshops),
          categoryId: catId,
          mode: chosenCat ? chosenCat.mode : inferModeFromLabel($('wsTypeLabelDisplay')?.value || '', 'Online'),
          organizerType: orgType,
          organizerDeveloperId: orgType === 'Developer' ? ($('wsOrganizerDeveloperId')?.value || '') : '',
          organizerDealerId: orgType === 'Dealer' ? ($('wsOrganizerDealerId')?.value || '') : '',
          organizerName,
          contactNo,
          title,
          city,
          duration: $('wsDuration').value.trim(),
          venue,
          date: dateVal,
          time: timeVal,
          lat: Number($('wsLat').value) || 22.0797,
          lng: Number($('wsLng').value) || 82.1409,
          radiusMeters: radiusVal || 250,
          capacity: capVal || 100,
          status: $('wsStatus')?.value || 'Open'
        };
        if (editId) {
          const idx = db.workshops.findIndex(w => w.id === editId);
          if (idx >= 0) db.workshops[idx] = rec;
        } else {
          db.workshops.push(rec);
        }
        lastSavedWsId = rec.id;
        saveDB();
        $('resetWsFormBtn')?.click();
        renderAdminWorkshopsView();
        const noticeBox = $('wsTableNoticeBanner');
        if (noticeBox) {
          const isVisiblePublic = isWorkshopAllowedByCategory(rec) && isWsFutureOrToday(rec);
          noticeBox.innerHTML = isVisiblePublic
            ? `✔ <strong>सेव हो गया (${esc(rec.id)}):</strong> ${esc(fmtDateIN(rec.date))} — ${esc(rec.city)} (${esc(rec.title)}) अब डैशबोर्ड, वर्कशॉप सूची और रजिस्ट्रेशन में लाइव है।`
            : `⚠️ <strong>${esc(rec.id)} सेव हुआ</strong> (${esc(fmtDateIN(rec.date))} — ${esc(rec.city)}), लेकिन वर्तमान स्थिति/कैटेगरी (${esc(getWorkshopStatusMeta(rec).label)}) के कारण यह आगामी पब्लिक सूची में नहीं दिखेगा। नीचे सूची से स्थिति या कैटेगरी ON चेक करें।`;
          noticeBox.classList.remove('hidden');
          noticeBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        flashScreen('edit');
        showToast('✔ वर्कशॉप / मास्टर क्लास सफलतापूर्वक सेव हो गया!');
      };

      const catIsOff = chosenCat.enabled === false || (orgType === 'Dealer' ? chosenCat.allowDealer === false : chosenCat.allowDeveloper === false);
      if (editId) {
        askConfirm('क्या आप इस वर्कशॉप / मास्टर क्लास के एडिट किए गए बदलाव सेव करना चाहते हैं?', () => saveWs(false));
      } else if (catIsOff) {
        askConfirm(
          `⚠️ "${chosenCat.name}" कैटेगरी या "${orgType === 'Dealer' ? 'डीलर द्वारा' : 'डेवलपर द्वारा'}" विकल्प अभी OFF है।\n\nक्या आप इसे ऑटोमैटिक ON करके यह वर्कशॉप सेव करना चाहते हैं ताकि यह डैशबोर्ड व रजिस्ट्रेशन में दिखाई दे?`,
          () => saveWs(true)
        );
      } else {
        saveWs(false);
      }
    });

    // Admin Expense Head Form (New & Edit)
    $('resetExpHeadBtn')?.addEventListener('click', () => {
      $('adminExpenseHeadForm')?.reset();
      if ($('editExpHeadId')) $('editExpHeadId').value = '';
      if ($('expHeadFormHeading')) $('expHeadFormHeading').textContent = 'नया एक्सपेंस हेड जोड़ें';
      $('resetExpHeadBtn')?.classList.add('hidden');
    });
    $('adminExpenseHeadForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editExpHeadId')?.value || '').trim();
      const nm = $('newExpHeadName').value.trim();
      if (!nm) return;
      const doSaveHead = () => {
        if (editId) {
          const hd = db.expenseHeads.find(h => h.id === editId);
          if (hd) hd.name = nm;
        } else {
          db.expenseHeads.push({ id: nextId('EH', db.expenseHeads), name: nm });
        }
        saveDB();
        $('resetExpHeadBtn')?.click();
        renderAdminExpHeadView();
        flashScreen('edit');
        showToast(editId ? '✔ एक्सपेंस हेड सफलतापूर्वक अपडेट हो गया।' : '✔ नया खर्च शीर्षक जुड़ गया।');
      };
      if (editId) {
        askConfirm(`क्या आप एक्सपेंस हेड का नाम बदलकर "${nm}" करना चाहते हैं?`, doSaveHead);
      } else {
        doSaveHead();
      }
    });

    // Admin Data Source Master Form (New & Edit)
    $('resetDataSourceBtn')?.addEventListener('click', () => {
      $('adminDataSourceForm')?.reset();
      if ($('editDataSourceOldName')) $('editDataSourceOldName').value = '';
      if ($('dataSourceFormHeading')) $('dataSourceFormHeading').textContent = 'नया डेटा सोर्स जोड़ें';
      $('resetDataSourceBtn')?.classList.add('hidden');
    });
    $('adminDataSourceForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const oldName = ($('editDataSourceOldName')?.value || '').trim();
      const newName = ($('newDataSourceName')?.value || '').trim();
      if (!newName) return;
      const masterList = getPartySourcesMasterList(db);
      const dupOther = masterList.find(
        s => s.toLowerCase() === newName.toLowerCase() && (!oldName || s.toLowerCase() !== oldName.toLowerCase())
      );
      if (dupOther) {
        showToast('⚠️ यह डेटा सोर्स पहले से मौजूद है: ' + dupOther);
        return;
      }
      const doSaveSource = () => {
        if (!Array.isArray(db.partySources)) db.partySources = [];
        db.settings = db.settings || {};
        db.settings.partySourcesPendingSync = true;
        if (oldName) {
          const nowIso = new Date().toISOString();
          let replaced = false;
          db.partySources = db.partySources.map(s => {
            if (String(s || '').trim().toLowerCase() === oldName.toLowerCase()) {
              replaced = true;
              return newName;
            }
            return s;
          });
          if (!replaced) db.partySources.push(newName);
          (db.members || []).forEach(m => {
            if (m && String(m.dataSource || '').trim().toLowerCase() === oldName.toLowerCase()) {
              m.dataSource = newName;
              m.updatedAt = nowIso;
            }
          });
          (db.registrations || []).forEach(r => {
            if (r && String(r.dataSource || '').trim().toLowerCase() === oldName.toLowerCase()) {
              r.dataSource = newName;
              r.updatedAt = nowIso;
            }
          });
        } else {
          registerPartySourceMaster(newName, db);
        }
        saveDB();
        $('resetDataSourceBtn')?.click();
        renderAdminDataSourceView();
        flashScreen(oldName ? 'edit' : 'save');
        showToast(oldName ? `✔ डेटा सोर्स नाम बदलकर "${newName}" किया गया।` : `✔ नया डेटा सोर्स "${newName}" जुड़ गया।`);
      };
      if (oldName) {
        askConfirm(`क्या आप डेटा सोर्स "${oldName}" का नाम बदलकर "${newName}" करना चाहते हैं?`, doSaveSource);
      } else {
        doSaveSource();
      }
    });

    // Admin Pricing Form (Multi-Item + End User + Dealer)
    [
      'priceMrp',
      'priceMrpEnabled',
      'priceOffer1Enabled',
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
    $('swPricingItemSelect')?.addEventListener('change', () => {
      selectedSoftwareItemId = $('swPricingItemSelect')?.value || 'ITM-1';
      renderSoftwareView();
    });
    $('swMultiItemCompareBox')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-pick-sw-item]');
      if (!btn) return;
      selectedSoftwareItemId = btn.getAttribute('data-pick-sw-item') || 'ITM-1';
      renderSoftwareView();
    });
    $('swPricingWsSelect')?.addEventListener('change', renderSoftwareView);

    $('priceItemSelect')?.addEventListener('change', () => {
      selectedPricingItemId = $('priceItemSelect').value || 'ITM-1';
      selectedPricingWsId = 'global';
      $('priceItemMetaBox')?.classList.add('hidden');
      renderAdminPricingView();
    });
    document.querySelectorAll('#priceModeTabs [data-pricetab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activePriceModeTab = btn.getAttribute('data-pricetab') || 'enduser';
        syncPriceModeTabsUI();
      });
    });
    $('addPriceItemBtn')?.addEventListener('click', () => {
      if ($('priceItemMetaMode')) $('priceItemMetaMode').value = 'add';
      if ($('priceItemNameInput')) $('priceItemNameInput').value = '';
      if ($('priceItemCodeInput')) $('priceItemCodeInput').value = '';
      if ($('priceItemEnabledChk')) $('priceItemEnabledChk').checked = true;
      $('priceItemMetaBox')?.classList.remove('hidden');
      $('priceItemNameInput')?.focus();
    });
    $('editPriceItemMetaBtn')?.addEventListener('click', () => {
      const curItem = getItemById(selectedPricingItemId);
      if ($('priceItemMetaMode')) $('priceItemMetaMode').value = 'edit';
      if ($('priceItemNameInput')) $('priceItemNameInput').value = curItem.name || '';
      if ($('priceItemCodeInput')) $('priceItemCodeInput').value = curItem.code || '';
      if ($('priceItemEnabledChk')) $('priceItemEnabledChk').checked = curItem.enabled !== false;
      $('priceItemMetaBox')?.classList.remove('hidden');
      $('priceItemNameInput')?.focus();
    });
    $('cancelPriceItemMetaBtn')?.addEventListener('click', () => {
      $('priceItemMetaBox')?.classList.add('hidden');
    });
    $('savePriceItemMetaBtn')?.addEventListener('click', () => {
      const mode = $('priceItemMetaMode')?.value || 'add';
      const name = ($('priceItemNameInput')?.value || '').trim();
      const code = ($('priceItemCodeInput')?.value || '').trim();
      const enabled = !!$('priceItemEnabledChk')?.checked;
      if (!name) {
        showToast('कृपया आइटम / मॉडल का नाम दर्ज करें।');
        $('priceItemNameInput')?.focus();
        return;
      }
      const items = getItemsList();
      if (mode === 'add') {
        const baseItem = getItemById(selectedPricingItemId);
        const newId = nextId('ITM', items);
        const newItem = normalizeItemRecord({
          id: newId,
          name,
          code: code || newId,
          enabled,
          pricing: JSON.parse(JSON.stringify(baseItem.pricing || db.pricing || {})),
          workshopPricing: {},
          dealerCommonPrice: Number(baseItem.dealerCommonPrice) || 5000,
          dealerCustomPrices: {}
        }, items.length, db.pricing, {});
        db.items.push(newItem);
        selectedPricingItemId = newId;
        selectedPricingWsId = 'global';
        showToast(`✔ नया आइटम "${name}" जुड़ गया — अब इसका एंड यूज़र और डीलर प्राइस सेट करें।`);
      } else {
        const curItem = getItemById(selectedPricingItemId);
        curItem.name = name;
        curItem.code = code;
        curItem.enabled = enabled;
        showToast(`✔ आइटम "${name}" अपडेट हो गया।`);
      }
      $('priceItemMetaBox')?.classList.add('hidden');
      saveDB();
      renderAdminPricingView();
      flashScreen('edit');
    });
    $('deletePriceItemBtn')?.addEventListener('click', () => {
      const items = getItemsList();
      const curItem = getItemById(selectedPricingItemId);
      if (items.length <= 1 || curItem.id === items[0].id) {
        showToast('मुख्य आइटम को डिलीट नहीं किया जा सकता।');
        return;
      }
      askConfirm(`⚠️ क्या आप आइटम "${curItem.name}" को हटाना चाहते हैं?`, () => {
        db.items = items.filter(it => it.id !== curItem.id);
        selectedPricingItemId = db.items[0].id;
        selectedPricingWsId = 'global';
        saveDB();
        renderAdminPricingView();
        flashScreen('delete');
        showToast('आइटम डिलीट किया गया।');
      });
    });

    $('priceTargetWsId')?.addEventListener('change', () => {
      selectedPricingWsId = $('priceTargetWsId').value || 'global';
      renderAdminPricingView();
    });

    $('resetWsPriceBtn')?.addEventListener('click', () => {
      const wsId = selectedPricingWsId;
      const items = getItemsList();
      const curItem = getItemById(selectedPricingItemId);
      if (!wsId || wsId === 'global' || !curItem.workshopPricing || !curItem.workshopPricing[wsId]) return;
      const ws = getWorkshopById(wsId);
      askConfirm(`⚠️ क्या आप "${curItem.name}" के लिए "${ws ? ws.city + ' (' + fmtDateIN(ws.date) + ')' : wsId}" की कस्टम प्राइसिंग हटाकर ग्लोबल प्राइस पर वापस लाना चाहते हैं?`, () => {
        delete curItem.workshopPricing[wsId];
        if (curItem.id === items[0].id && db.workshopPricing) {
          delete db.workshopPricing[wsId];
        }
        saveDB();
        renderAdminPricingView();
        flashScreen('delete');
        showToast('वर्कशॉप की कस्टम प्राइसिंग हटाकर डिफ़ॉल्ट ग्लोबल कर दी गई।');
      });
    });

    $('adminPricingForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const items = getItemsList();
      const curItem = getItemById(selectedPricingItemId);
      const targetWsId = ($('priceTargetWsId')?.value || selectedPricingWsId || 'global').trim();
      const newPricingObj = {
        mrp: Number($('priceMrp').value) || 0,
        mrpEnabled: $('priceMrpEnabled') ? !!$('priceMrpEnabled').checked : true,
        offer1Enabled: $('priceOffer1Enabled') ? !!$('priceOffer1Enabled').checked : true,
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
        offerNote: $('offerNote').value.trim(),
        allowInstallment: !!$('priceAllowInstallment')?.checked,
        installmentCount: Math.max(1, Number($('priceInstallmentCount')?.value) || 2),
        installmentDurationDays: Math.max(1, Number($('priceInstallmentDuration')?.value) || 30)
      };
      const targetWs = targetWsId !== 'global' ? getWorkshopById(targetWsId) : null;
      const msg = targetWs
        ? `क्या आप "${curItem.name}" के लिए वर्कशॉप "${targetWs.city} (${fmtDateIN(targetWs.date)})" की प्राइसिंग व ऑफर सेव करना चाहते हैं?`
        : `क्या आप "${curItem.name}" की ग्लोबल एंड यूज़र प्राइसिंग व ऑफर अपडेट करना चाहते हैं?`;
      askConfirm(msg, () => {
        if (targetWsId === 'global') {
          curItem.pricing = newPricingObj;
          if (curItem.id === items[0].id) db.pricing = newPricingObj;
        } else {
          if (!curItem.workshopPricing || typeof curItem.workshopPricing !== 'object') curItem.workshopPricing = {};
          curItem.workshopPricing[targetWsId] = newPricingObj;
          if (curItem.id === items[0].id) {
            if (!db.workshopPricing || typeof db.workshopPricing !== 'object') db.workshopPricing = {};
            db.workshopPricing[targetWsId] = newPricingObj;
          }
        }
        saveDB();
        renderAdminPricingView();
        flashScreen('edit');
        showToast(
          targetWs
            ? `✔ "${curItem.name}" — वर्कशॉप "${targetWs.city}" की कस्टम प्राइसिंग सेव हो गई।`
            : `✔ "${curItem.name}" की एंड यूज़र प्राइसिंग व ऑफर अपडेट हो गया।`
        );
      });
    });

    $('dealerCommonPriceForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const curItem = getItemById(selectedPricingItemId);
      const val = Math.max(0, Number($('dealerCommonPriceInput')?.value) || 0);
      curItem.dealerCommonPrice = val;
      saveDB();
      renderAdminPricingView();
      flashScreen('edit');
      showToast(`✔ "${curItem.name}" का कॉमन डीलर प्राइस ${fmtMoney(val)} सेव हो गया।`);
    });

    $('selectiveDealerPriceForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const curItem = getItemById(selectedPricingItemId);
      const dlrId = $('selectiveDealerSelect')?.value || '';
      if (!dlrId) {
        showToast('कृपया डीलर चुनें।');
        return;
      }
      const dlr = (db.dealers || []).find(d => d.id === dlrId);
      const priceVal = Math.max(0, Number($('selectiveDealerPriceInput')?.value) || 0);
      const note = ($('selectiveDealerNoteInput')?.value || '').trim();
      if (!curItem.dealerCustomPrices || typeof curItem.dealerCustomPrices !== 'object') curItem.dealerCustomPrices = {};
      curItem.dealerCustomPrices[dlrId] = {
        price: priceVal,
        note,
        updatedAt: new Date().toISOString()
      };
      saveDB();
      if ($('selectiveDealerNoteInput')) $('selectiveDealerNoteInput').value = '';
      renderAdminPricingView();
      flashScreen('edit');
      showToast(`✔ ${dlr ? dlr.name : 'डीलर'} के लिए "${curItem.name}" का पर्टिकुलर प्राइस ${fmtMoney(priceVal)} सेव हो गया।`);
    });

    $('selectiveDealerPriceTableWrap')?.addEventListener('click', e => {
      const editBtn = e.target.closest('[data-edit-dlr-price]');
      if (editBtn) {
        const dId = editBtn.getAttribute('data-edit-dlr-price');
        const curItem = getItemById(selectedPricingItemId);
        const eff = getEffectiveDealerPrice(curItem.id, dId);
        if ($('selectiveDealerSelect')) $('selectiveDealerSelect').value = dId;
        if ($('selectiveDealerPriceInput')) $('selectiveDealerPriceInput').value = eff.price;
        if ($('selectiveDealerNoteInput')) $('selectiveDealerNoteInput').value = eff.isCustom ? eff.note : '';
        $('selectiveDealerPriceInput')?.focus();
        return;
      }
      const resetBtn = e.target.closest('[data-reset-dlr-price]');
      if (resetBtn) {
        const dId = resetBtn.getAttribute('data-reset-dlr-price');
        const curItem = getItemById(selectedPricingItemId);
        const dlr = (db.dealers || []).find(d => d.id === dId);
        askConfirm(`क्या आप ${dlr ? dlr.name : 'इस डीलर'} का पर्टिकुलर प्राइस हटाकर वापस कॉमन डीलर प्राइस (${fmtMoney(curItem.dealerCommonPrice)}) लागू करना चाहते हैं?`, () => {
          if (curItem.dealerCustomPrices) delete curItem.dealerCustomPrices[dId];
          saveDB();
          renderAdminPricingView();
          flashScreen('delete');
          showToast('✔ डीलर पर वापस कॉमन प्राइस लागू हो गया।');
        });
      }
    });

    $('allItemsPriceSummaryWrap')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-select-price-item]');
      if (!btn) return;
      selectedPricingItemId = btn.getAttribute('data-select-price-item') || 'ITM-1';
      selectedPricingWsId = 'global';
      renderAdminPricingView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Admin Dealer Form (Add + Edit)
    $('resetDealerFormBtn')?.addEventListener('click', () => {
      $('adminDealerForm')?.reset();
      if ($('editDealerId')) $('editDealerId').value = '';
      if ($('dealerFormHeading')) $('dealerFormHeading').textContent = 'नया डीलर जोड़ें';
      $('resetDealerFormBtn')?.classList.add('hidden');
    });
    $('adminDealerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editDealerId')?.value || '').trim();
      const uid = $('dealerUserId').value.trim();
      if (db.dealers.some(d => d.id !== editId && String(d.userId || '').toLowerCase() === uid.toLowerCase())) {
        showToast('यह डीलर User ID पहले से मौजूद है।');
        return;
      }
      const doSaveDealer = () => {
        const prev = editId ? db.dealers.find(d => d.id === editId) : null;
        const rec = {
          id: editId || nextId('DLR', db.dealers),
          name: $('dealerName').value.trim(),
          city: $('dealerCity').value.trim(),
          mobile: $('dealerMobile').value.trim(),
          email: $('dealerEmail').value.trim(),
          userId: uid,
          password: $('dealerPassword').value.trim() || (prev && prev.password) || gen4DigitPin(),
          commType: $('dealerCommType').value,
          commValue: Number($('dealerCommValue').value) || 0,
          target: Number($('dealerTarget').value) || 10
        };
        if (editId) {
          const idx = db.dealers.findIndex(d => d.id === editId);
          if (idx >= 0) db.dealers[idx] = rec;
        } else {
          db.dealers.push(rec);
        }
        saveDB();
        $('resetDealerFormBtn')?.click();
        renderAdminDealersView();
        flashScreen('edit');
        showToast(editId ? '✔ डीलर विवरण सफलतापूर्वक अपडेट हो गया।' : '✔ नया डीलर जुड़ गया।');
      };
      if (editId) {
        askConfirm(`क्या आप डीलर "${$('dealerName').value.trim()}" के बदलाव सेव करना चाहते हैं?`, doSaveDealer);
      } else {
        doSaveDealer();
      }
    });

    // Admin Developer Form (Add + Edit)
    $('resetDevFormBtn')?.addEventListener('click', resetDeveloperForm);
    $('adminDeveloperForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editDevId')?.value || '').trim();
      const doSaveDev = () => {
        const rec = {
          id: editId || nextId('DEV', db.developers || []),
          name: $('devName').value.trim(),
          city: $('devCity').value.trim(),
          mobile: $('devMobile').value.trim(),
          email: $('devEmail').value.trim(),
          roleNote: $('devRoleNote').value.trim(),
          status: $('devStatus')?.value || 'Active'
        };
        if (!Array.isArray(db.developers)) db.developers = [];
        if (editId) {
          const idx = db.developers.findIndex(d => d.id === editId);
          if (idx >= 0) db.developers[idx] = rec;
        } else {
          db.developers.push(rec);
        }
        saveDB();
        resetDeveloperForm();
        renderAdminDevelopersView();
        syncWorkshopOrganizerDealerUI(false);
        flashScreen('edit');
        showToast(editId ? '✔ डेवलपर विवरण सफलतापूर्वक अपडेट हो गया।' : '✔ नया डेवलपर जुड़ गया।');
      };
      if (editId) {
        askConfirm(`क्या आप डेवलपर "${$('devName').value.trim()}" के बदलाव सेव करना चाहते हैं?`, doSaveDev);
      } else {
        doSaveDev();
      }
    });

    // Admin Promoter Form (Add + Edit)
    $('resetPartnerFormBtn')?.addEventListener('click', () => {
      $('adminPartnerForm')?.reset();
      if ($('editPartnerId')) $('editPartnerId').value = '';
      if ($('partnerFormHeading')) $('partnerFormHeading').textContent = 'मैनेजर जोड़ें';
      $('resetPartnerFormBtn')?.classList.add('hidden');
    });
    $('adminPartnerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editPartnerId')?.value || '').trim();
      const doSavePartner = () => {
        const rec = {
          id: editId || nextId('PRT', db.partners),
          name: $('partnerName').value.trim(),
          mobile: $('partnerMobile').value.trim(),
          sharePct: Number($('partnerSharePct').value) || 0,
          roleNote: $('partnerRoleNote').value.trim()
        };
        if (editId) {
          const idx = db.partners.findIndex(p => p.id === editId);
          if (idx >= 0) db.partners[idx] = rec;
        } else {
          db.partners.push(rec);
        }
        saveDB();
        $('resetPartnerFormBtn')?.click();
        renderAdminPartnersView();
        flashScreen('edit');
        showToast(editId ? '✔ मैनेजर विवरण सफलतापूर्वक अपडेट हो गया।' : '✔ नया मैनेजर जुड़ गया।');
      };
      if (editId) {
        askConfirm(`क्या आप मैनेजर "${$('partnerName').value.trim()}" के बदलाव सेव करना चाहते हैं?`, doSavePartner);
      } else {
        doSavePartner();
      }
    });

    // Admin Staff Form (Add + Edit)
    $('resetStaffFormBtn')?.addEventListener('click', () => {
      $('adminStaffForm')?.reset();
      if ($('editStaffId')) $('editStaffId').value = '';
      if ($('staffFormHeading')) $('staffFormHeading').textContent = 'नया स्टाफ जोड़ें';
      $('resetStaffFormBtn')?.classList.add('hidden');
    });
    $('adminStaffForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editStaffId')?.value || '').trim();
      const doSaveStaff = () => {
        const rec = {
          id: editId || nextId('STF', db.staff),
          name: $('staffName').value.trim(),
          mobile: $('staffMobile').value.trim(),
          role: $('staffRole').value.trim(),
          salary: Number($('staffSalary').value) || 0,
          city: $('staffCity').value.trim()
        };
        if (editId) {
          const idx = db.staff.findIndex(s => s.id === editId);
          if (idx >= 0) db.staff[idx] = rec;
        } else {
          db.staff.push(rec);
        }
        saveDB();
        $('resetStaffFormBtn')?.click();
        renderAdminStaffView();
        flashScreen('edit');
        showToast(editId ? '✔ स्टाफ विवरण सफलतापूर्वक अपडेट हो गया।' : '✔ नया स्टाफ सदस्य जुड़ गया।');
      };
      if (editId) {
        askConfirm(`क्या आप स्टाफ "${$('staffName').value.trim()}" के बदलाव सेव करना चाहते हैं?`, doSaveStaff);
      } else {
        doSaveStaff();
      }
    });

    // Admin User Create & Edit Form
    if ($('resetAdminFormBtn')) {
      $('resetAdminFormBtn')?.addEventListener('click', () => {
        $('adminCreateUserForm')?.reset();
        populateUserMasterRoleSelect();
        if ($('editAdminId')) $('editAdminId').value = '';
        if ($('adminFormHeading')) $('adminFormHeading').textContent = 'नया यूज़र / एडमिन बनाएं';
        $('resetAdminFormBtn')?.classList.add('hidden');
      });
    }
    $('jumpToRoleMgrBtn')?.addEventListener('click', () => {
      activeUserMgmtTab = 'users';
      syncUserMgmtTabsUI();
      document.querySelectorAll('.sidebar [data-view], #groupTopSubNavBar [data-view]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-view') === 'm-admin');
      });
      renderAdminUsersView();
      resetRoleManageForm();
      $('roleLabelInput')?.focus();
      $('roleSyncManagerCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('roleResetBtn')?.addEventListener('click', () => {
      resetRoleManageForm();
    });
    $('roleManageForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editKey = ($('editRoleKey')?.value || '').trim();
      const label = ($('roleLabelInput')?.value || '').trim();
      const scopeVal = ($('roleLoginScopeInput')?.value || 'user').trim();
      if (!label) return;
      const roles = getRolesList();
      if (roles.some(r => r.key !== editKey && r.label.toLowerCase() === label.toLowerCase())) {
        showToast('यह रोल नाम पहले से मौजूद है। कृपया दूसरा नाम चुनें।');
        return;
      }
      if (editKey) {
        const target = (db.roles || []).find(r => r.key === editKey);
        if (!target) return;
        target.label = label;
        if (!target.isGuest && !target.lockedAllTrue) {
          target.loginScope = scopeVal === 'admin' ? 'admin' : 'user';
        }
        markRolesPendingSync(target.key);
        ensureRolesInitialized(db);
        saveDB();
        resetRoleManageForm();
        renderAdminUsersView();
        renderPermissionsMatrix();
        applyThemeAndPermissions();
        flashScreen('edit');
        showToast(`✔ रोल "${label}" अपडेट हो गया — यूज़र मास्टर व परमिशन में नाम सिंक हो गया!`);
      } else {
        let baseSlug = label.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
        if (!baseSlug) baseSlug = 'Role';
        let newKey = baseSlug;
        let n = 1;
        while (roles.some(r => r.key.toLowerCase() === newKey.toLowerCase())) {
          n += 1;
          newKey = `${baseSlug}_${n}`;
        }
        const loginScope = scopeVal === 'admin' ? 'admin' : 'user';
        if (!Array.isArray(db.roles)) db.roles = getRolesList();
        db.roles.push({
          key: newKey,
          label,
          loginScope,
          isCore: false,
          isGuest: false,
          lockedAllTrue: false,
          _localPendingSync: true
        });
        if (!db.rolePermissions) db.rolePermissions = getDefaultRolePermissions();
        db.rolePermissions[newKey] = createDefaultRolePermMap(loginScope);
        markRolesPendingSync(newKey);
        ensureRolesInitialized(db);
        saveDB();
        resetRoleManageForm();
        renderAdminUsersView();
        populateUserMasterRoleSelect(newKey);
        renderPermissionsMatrix();
        applyThemeAndPermissions();
        flashScreen('save');
        showToast(`✔ नया रोल "${label}" जुड़ गया व परमिशन मैट्रिक्स में ऑटो-क्रिएट हो गया!`);
      }
    });
    $('rolesManageListWrap')?.addEventListener('click', e => {
      const editBtn = e.target.closest('[data-edit-role-key]');
      if (editBtn) {
        loadRoleIntoForm(editBtn.getAttribute('data-edit-role-key'));
        return;
      }
      const delBtn = e.target.closest('[data-del-role-key]');
      if (delBtn) {
        const key = delBtn.getAttribute('data-del-role-key');
        const rDef = getRolesList().find(x => x.key === key);
        if (!rDef || rDef.isCore || rDef.isGuest || rDef.lockedAllTrue) return;
        const usedCount = (db.admins || []).filter(a => resolvePermissionRoleFromUserRole(a.role) === key).length;
        if (usedCount > 0) {
          showToast(`⚠️ रोल "${rDef.label}" में ${usedCount} यूज़र अकाउंट हैं। हटाने से पहले उनका रोल बदलें।`, 4200);
          return;
        }
        askConfirm(`⚠️ क्या आप वाकई रोल "${rDef.label}" को हटाना चाहते हैं? (परमिशन कॉलम भी हट जाएगा)`, () => {
          db.roles = (db.roles || []).filter(x => x.key !== key);
          if (db.rolePermissions) delete db.rolePermissions[key];
          markRolesPendingSync();
          ensureRolesInitialized(db);
          saveDB();
          resetRoleManageForm();
          renderAdminUsersView();
          renderPermissionsMatrix();
          applyThemeAndPermissions();
          flashScreen('delete');
          showToast(`✔ रोल "${rDef.label}" हटाया गया।`);
        });
      }
    });
    document.querySelectorAll('#userMgmtTabs [data-umtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeUserMgmtTab = btn.getAttribute('data-umtab') || 'permissions';
        syncUserMgmtTabsUI();
        const activeNavKey = (currentView === 'm-permissions' && activeUserMgmtTab === 'users') ? 'm-admin' : currentView;
        document.querySelectorAll('.sidebar [data-view], #groupTopSubNavBar [data-view]').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-view') === activeNavKey);
        });
        if (activeUserMgmtTab === 'users') renderAdminUsersView();
        else renderPermissionsMatrix();
      });
    });
    $('adminCreateUserForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editAdminId')?.value || '').trim();
      const uid = $('newAdminId').value.trim();
      if (db.admins.some(a => a.id !== editId && a.userId.toLowerCase() === uid.toLowerCase())) {
        showToast('यह User ID पहले से मौजूद है।');
        return;
      }
      const doSaveAdmin = () => {
        const prevRec = editId ? (db.admins || []).find(a => a.id === editId) : null;
        const nowIso = new Date().toISOString();
        const rec = {
          id: editId || nextId('ADM', db.admins),
          name: $('newAdminName').value.trim(),
          mobile: ($('newAdminMobile')?.value || '').replace(/\D/g, '').slice(-10),
          userId: uid,
          password: $('newAdminPass').value.trim(),
          role: $('newAdminRole').value || 'Admin',
          city: $('newAdminCity').value.trim(),
          _localPendingSync: !(_cloudAuth && _cloudAuth.currentUser),
          createdAt: (prevRec && prevRec.createdAt) || nowIso,
          updatedAt: nowIso
        };
        if (editId) {
          const idx = db.admins.findIndex(a => a.id === editId);
          if (idx >= 0) db.admins[idx] = rec;
        } else {
          db.admins.push(rec);
        }
        refreshLocalAdminVerifiers();
        saveDB();
        $('resetAdminFormBtn')?.click();
        renderAdminUsersView();
        flashScreen('edit');
        if (_cloudFs && _cloudAuth && !_cloudAuth.currentUser) {
          showToast('✔ पासवर्ड सेव हुआ! ⚠️ अन्य मोबाइल/डिवाइस में सिंक करने के लिए "बैकअप व सेटिंग्स" में Firebase लॉगिन करें।', 5200);
        } else {
          showToast(editId ? '✔ एडमिन अकाउंट क्लाउड व लोकल दोनों में अपडेट हो गया।' : '✔ नया एडमिन यूज़र तैयार हो गया।');
        }
      };
      if (editId) {
        askConfirm(`क्या आप एडमिन "${uid}" के बदलाव सेव करना चाहते हैं?`, doSaveAdmin);
      } else {
        doSaveAdmin();
      }
    });

    // Member Master CRUD, Sync & Filters
    $('memBizOtherChk')?.addEventListener('change', () => {
      const isOn = !!$('memBizOtherChk')?.checked;
      $('memBizOtherWrap')?.classList.toggle('hidden', !isOn);
      if (!isOn && $('memBizOtherText')) $('memBizOtherText').value = '';
    });
    $('regenMemPinBtn')?.addEventListener('click', () => {
      if ($('memPin')) $('memPin').value = gen4DigitPin();
    });
    $('toggleMemberFormBtn')?.addEventListener('click', () => {
      const card = $('memberFormCard');
      if (!card) return;
      const willShow = card.classList.contains('hidden');
      card.classList.toggle('hidden', !willShow);
      $('toggleMemberFormBtn').textContent = willShow ? '✕ फॉर्म बंद करें' : '➕ नया पार्टी जोड़ें';
      if (willShow && !($('editMemberId')?.value || '').trim()) {
        resetMemberFormUI();
      } else if (!willShow) {
        resetMemberFormUI();
        returnToFollowupIfRequested();
      }
    });
    $('closeMemberFormBtn')?.addEventListener('click', () => {
      $('memberFormCard')?.classList.add('hidden');
      if ($('toggleMemberFormBtn')) $('toggleMemberFormBtn').textContent = '➕ नया पार्टी जोड़ें';
      resetMemberFormUI();
      returnToFollowupIfRequested();
    });
    $('syncMembersNowBtn')?.addEventListener('click', () => {
      const removedDup = deduplicateMembersList(db);
      syncMembersFromRegistrations(db, true);
      deduplicateMembersList(db);
      saveDB();
      renderAdminMembersView();
      showToast(`✔ डेटाबेस कंपाइल व सिंक पूर्ण! कुल ${(db.members || []).length} यूनिक पार्टी${removedDup ? ` (${removedDup} डुप्लीकेट हटे)` : ''}।`);
    });
    $('partyExcelSampleBtn')?.addEventListener('click', downloadPartyMasterSampleXlsx);
    $('partyImpSampleBtn')?.addEventListener('click', downloadPartyMasterSampleXlsx);
    $('partyExcelImportBtn')?.addEventListener('click', () => {
      syncPartySourceDatalists();
      if ($('partyImpSourceType')) $('partyImpSourceType').value = '';
      if ($('partyImpSourceDetail')) $('partyImpSourceDetail').value = '';
      if ($('partyExcelImportInput')) $('partyExcelImportInput').value = '';
      $('partyImportModal')?.classList.remove('hidden');
    });
    $('partyImpConfirmBtn')?.addEventListener('click', async () => {
      const chosenImpSrc = ($('partyImpSourceType')?.value || '').trim();
      if (!chosenImpSrc) {
        showToast('कृपया पहले डेटा सोर्स मास्टर से डेटा सोर्स चुनें!');
        $('partyImpSourceType')?.focus();
        return;
      }
      const file = $('partyExcelImportInput')?.files?.[0];
      if (!file) {
        showToast('कृपया पहले .xlsx या .csv फ़ाइल चुनें।');
        return;
      }
      const dataSource = normalizePartyDataSource(chosenImpSrc);
      const sourceDetail = ($('partyImpSourceDetail')?.value || '').trim();
      $('partyImportModal')?.classList.add('hidden');
      await handlePartyMasterExcelImport(file, { dataSource, sourceDetail });
    });
    ['memberSearchInput', 'memberFilterStatus', 'memberFilterSource', 'memberFilterState', 'memberFilterCity'].forEach(id => {
      $(id)?.addEventListener(id === 'memberSearchInput' ? 'input' : 'change', renderAdminMembersView);
    });
    $('toggleCustMasterAddBtn')?.addEventListener('click', () => {
      const card = $('custMasterAddCard');
      if (!card) return;
      const opening = card.classList.contains('hidden');
      card.classList.toggle('hidden');
      if ($('cmCategory') && opening) $('cmCategory').value = activeCustomerMasterTab;
    });
    $('closeCustMasterAddBtn')?.addEventListener('click', () => {
      $('custMasterAddCard')?.classList.add('hidden');
    });
    ['custMasterSearchInput', 'custMasterCityFilter', 'custMasterSourceFilter', 'custMasterLimitSelect'].forEach(id => {
      $(id)?.addEventListener(id === 'custMasterSearchInput' ? 'input' : 'change', () => {
        customerMasterPage = 1;
        renderAdminCustomerMasterView();
      });
    });
    $('custMasterAddForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const mob = ($('cmMobile')?.value || '').replace(/\D/g, '').slice(-10);
      const name = ($('cmName')?.value || '').trim();
      const studio = ($('cmStudio')?.value || '').trim();
      const city = ($('cmCity')?.value || '').trim();
      const cat = normalizeCustomerCategory($('cmCategory')?.value || activeCustomerMasterTab, false);
      const src = normalizePartyDataSource($('cmDataSource')?.value || '');
      const addr = ($('cmAddress')?.value || '').trim();
      if (mob.length !== 10 || !name || !city) {
        showToast('कृपया 10 अंकों का मोबाइल, पूरा नाम और शहर भरें।');
        return;
      }
      if (!Array.isArray(db.members)) db.members = [];
      const existing = db.members.find(m => String(m.mobile || '').replace(/\D/g, '').slice(-10) === mob);
      const nowIso = new Date().toISOString();
      if (existing) {
        if (!existing.studio && studio) existing.studio = studio;
        if (!existing.address && addr) existing.address = addr;
        if (!existing.clientCity && city) existing.clientCity = city;
        if (src && !existing.dataSource) existing.dataSource = src;
        existing.customerCategory = cat;
        existing.isRegularClient = (cat === 'regular');
        existing.updatedAt = nowIso;
      } else {
        db.members.push({
          id: 'MBR-' + mob,
          name,
          mobile: mob,
          userId: mob,
          pin: gen4DigitPin(),
          studio,
          address: addr || city,
          clientCity: city,
          state: 'CG',
          email: '',
          businessType: 'Studio',
          businessTypes: ['Studio'],
          businessOther: '',
          dealerId: '',
          dataSource: src,
          sourceDetail: 'Customer Master',
          customerCategory: cat,
          isRegularClient: (cat === 'regular'),
          status: 'Active',
          note: '',
          joinedDate: getTodayIsoLocal(),
          createdAt: nowIso,
          updatedAt: nowIso
        });
      }
      (db.registrations || []).forEach(r => {
        if (getMemberKeyForReg(r) === mob) {
          r.customerCategory = cat;
          r.isRegularClient = (cat === 'regular');
          r.updatedAt = nowIso;
        }
      });
      activeCustomerMasterTab = cat;
      customerMasterPage = 1;
      saveDB();
      $('custMasterAddForm')?.reset();
      $('custMasterAddCard')?.classList.add('hidden');
      renderAdminCustomerMasterView();
      if (currentView === 'm-member') renderAdminMembersView();
      flashScreen('save');
      showToast(`✔ "${name}" को ${(CUSTOMER_CATEGORY_META[cat] || CUSTOMER_CATEGORY_META.unknown).title} में सेव किया गया!`);
    });
    $('resetMemberFormBtn')?.addEventListener('click', () => {
      _partyEditReturnCtx = null;
      resetMemberFormUI();
    });
    $('adminMemberForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editMemberId')?.value || '').trim();
      const mobile = ($('memMobile')?.value || '').replace(/\D/g, '').slice(0, 10);
      const name = ($('memName')?.value || '').trim();
      const studio = ($('memStudio')?.value || '').trim();
      const address = ($('memAddress')?.value || '').trim();
      const clientCity = ($('memCity')?.value || '').trim();
      const state = formatPartyStateShort(($('memState')?.value || '').trim().toUpperCase());
      const email = ($('memEmail')?.value || '').trim();
      const pin = ($('memPin')?.value || '').replace(/\D/g, '');
      const dealerId = ($('memDealerId')?.value || '').trim();
      const rawMemSrc = ($('memDataSource')?.value || '').trim();
      if (!rawMemSrc) {
        showToast('कृपया डेटा सोर्स मास्टर से डेटा सोर्स चुनें!');
        $('memDataSource')?.focus();
        return;
      }
      const dataSource = normalizePartyDataSource(rawMemSrc);
      const sourceDetail = ($('memSourceDetail')?.value || '').trim();
      const isRegularClient = !!$('memIsRegularClient')?.checked;
      const status = $('memStatus')?.value || 'Active';
      const note = ($('memNote')?.value || '').trim();

      if (!name || mobile.length !== 10 || !address || !clientCity || !state) {
        showToast('कृपया नाम, 10 अंकों का मोबाइल, पता, शहर व स्टेट सही से भरें।');
        return;
      }
      if (!/^\d{4}$/.test(pin)) {
        showToast('लॉगिन PIN ठीक 4 अंकों का होना चाहिए।');
        $('memPin')?.focus();
        return;
      }

      const bizChecked = Array.from(document.querySelectorAll('.mem-biz-chk:checked')).map(c => c.value);
      const bizOtherTxt = ($('memBizOtherText')?.value || '').trim();
      if ($('memBizOtherChk')?.checked && !bizOtherTxt) {
        showToast('कृपया Other व्यवसाय के आगे विवरण लिखें।');
        $('memBizOtherText')?.focus();
        return;
      }
      const businessTypes = bizChecked.map(v => (v === 'Other' && bizOtherTxt ? `Other (${bizOtherTxt})` : v));
      const businessType = businessTypes.join(', ');

      if (!Array.isArray(db.members)) db.members = [];
      const dupMob = db.members.find(m => m.id !== editId && String(m.mobile || '').trim() === mobile);
      if (dupMob) {
        showToast('⚠️ यह मोबाइल नंबर (' + mobile + ') पहले से पार्टी मास्टर में दर्ज है (' + dupMob.name + ')!');
        return;
      }

      const doSaveMember = () => {
        const existing = editId ? db.members.find(m => m.id === editId) : null;
        const prevMob = existing ? String(existing.mobile || '').trim() : mobile;
        const nextCustCat = isRegularClient ? 'regular' : ((existing && existing.customerCategory === 'irregular') ? 'irregular' : 'unknown');
        const rec = Object.assign({}, existing || {}, {
          id: editId || nextId('MBR', db.members),
          name,
          mobile,
          userId: mobile,
          pin,
          studio,
          address,
          clientCity,
          state,
          email,
          businessType,
          businessTypes,
          businessOther: bizOtherTxt,
          dealerId,
          dataSource,
          sourceDetail,
          customerCategory: nextCustCat,
          isRegularClient,
          status,
          note,
          joinedDate: (existing && existing.joinedDate) || getTodayIsoLocal(),
          createdAt: (existing && existing.createdAt) || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        if (editId) {
          const idx = db.members.findIndex(m => m.id === editId);
          if (idx >= 0) db.members[idx] = rec;
        } else {
          db.members.push(rec);
        }

        // Cascade profile edits to all registrations & follow-ups for this member!
        (db.registrations || []).forEach(r => {
          if (String(r.mobile || '').trim() === prevMob || (editId && String(r.mobile || '').trim() === mobile)) {
            r.name = name;
            r.mobile = mobile;
            r.userId = mobile;
            r.pin = pin;
            r.studio = studio;
            r.address = address;
            r.clientCity = clientCity;
            r.state = state;
            r.email = email;
            r.businessType = businessType;
            r.businessTypes = businessTypes.slice();
            r.businessOther = bizOtherTxt;
            r.customerCategory = nextCustCat;
            r.isRegularClient = isRegularClient;
            if (dealerId) r.dealerId = dealerId;
          }
        });
        (db.followups || []).forEach(f => {
          if (String(f.mobile || '').trim() === prevMob || String(f.memberKey || '') === prevMob) {
            f.mobile = mobile;
            f.memberKey = mobile;
            f.memberName = name;
          }
        });

        saveDB();
        resetMemberFormUI();
        $('memberFormCard')?.classList.add('hidden');
        if ($('toggleMemberFormBtn')) $('toggleMemberFormBtn').textContent = '➕ नया पार्टी जोड़ें';
        renderAdminMembersView();
        flashScreen(editId ? 'edit' : 'save');
        showToast(editId ? '✔ पार्टी प्रोफ़ाइल व जुड़े रिकॉर्ड्स सफलतापूर्वक अपडेट हो गए!' : '✔ नया पार्टी मास्टर रिकॉर्ड जुड़ गया!');
        returnToFollowupIfRequested(mobile);
      };

      if (editId) {
        askConfirm(`क्या आप पार्टी "${name}" (${mobile}) के बदलाव सेव व सभी जुड़े रिकॉर्ड्स में सिंक करना चाहते हैं?`, doSaveMember);
      } else {
        doSaveMember();
      }
    });

    // Permissions Matrix: Auto-save every checkbox click + Manual Bulk Save
    $('rolePermissionsMatrixWrap')?.addEventListener('change', e => {
      const chk = e.target.closest('.perm-check');
      if (!chk) return;
      const role = chk.getAttribute('data-perm-role');
      const key = chk.getAttribute('data-perm-key');
      if (!role || !key) return;
      const roleDef = getRoleDef(role);
      const roleKey = roleDef ? roleDef.key : role;
      const rowMeta = PERMISSION_ROWS.find(r => r.key === key);
      if (rowMeta && rowMeta.isModeFlag && roleDef && (roleDef.lockedAllTrue || roleDef.loginScope === 'admin')) {
        chk.checked = false;
        showToast('🔒 एडमिन/सुपर एडमिन पर डायरेक्ट रजिस्ट्रेशन लॉक लागू नहीं होता।');
        return;
      }
      if (!(rowMeta && rowMeta.isModeFlag) && roleDef && roleDef.lockedAllTrue) {
        chk.checked = true;
        showToast('🔒 सुपर एडमिन की कोई भी परमिशन बंद नहीं की जा सकती।');
        return;
      }
      if (!db.rolePermissions) db.rolePermissions = getDefaultRolePermissions();
      if (!db.rolePermissions[roleKey]) db.rolePermissions[roleKey] = createDefaultRolePermMap(roleDef ? roleDef.loginScope : 'user');
      const nextVal = !!chk.checked;
      db.rolePermissions[roleKey][key] = nextVal;
      markRolesPendingSync(roleKey);

      const allPermsChks = Array.from(document.querySelectorAll('.perm-check'));
      if (key === 'public_direct_att_only' && nextVal) {
        db.rolePermissions[roleKey].public_direct_reg_only = false;
        const regOnlyChk = allPermsChks.find(el => el.getAttribute('data-perm-role') === roleKey && el.getAttribute('data-perm-key') === 'public_direct_reg_only');
        if (regOnlyChk) regOnlyChk.checked = false;
      } else if (key === 'public_direct_reg_only' && nextVal) {
        db.rolePermissions[roleKey].public_direct_att_only = false;
        const attOnlyChk = allPermsChks.find(el => el.getAttribute('data-perm-role') === roleKey && el.getAttribute('data-perm-key') === 'public_direct_att_only');
        if (attOnlyChk) attOnlyChk.checked = false;
      }
      if (key === 'view_dash_carousel') {
        DASH_SLIDE_SUB_KEYS.forEach(sk => {
          db.rolePermissions[roleKey][sk] = nextVal;
          const subChk = allPermsChks.find(el => el.getAttribute('data-perm-role') === roleKey && el.getAttribute('data-perm-key') === sk);
          if (subChk) subChk.checked = nextVal;
        });
      } else if (DASH_SLIDE_SUB_KEYS.includes(key)) {
        const anySubOn = DASH_SLIDE_SUB_KEYS.some(sk => !!db.rolePermissions[roleKey][sk]);
        db.rolePermissions[roleKey].view_dash_carousel = anySubOn;
        const masterChk = allPermsChks.find(el => el.getAttribute('data-perm-role') === roleKey && el.getAttribute('data-perm-key') === 'view_dash_carousel');
        if (masterChk) masterChk.checked = anySubOn;
      }

      saveDB();
      applyThemeAndPermissions();
      syncPermCloudStatusBanner();
      if (currentView === 'dashboard') renderDashboardView();
      else if (currentView === 'software') renderSoftwareView();
      const hasFb = !!(_cloudAuth && _cloudAuth.currentUser);
      showToast(
        !_cloudFs || hasFb
          ? `✔ ${roleDef ? roleDef.label : roleKey} परमिशन सेव हुई (${nextVal ? 'चालू' : 'बंद'})`
          : `⚠️ ${roleDef ? roleDef.label : roleKey} केवल लोकल में सेव (${nextVal ? 'चालू' : 'बंद'}) — क्लाउड सिंक हेतु ऊपर Firebase लॉगिन करें`,
        !_cloudFs || hasFb ? 2800 : 4800
      );
    });
    $('rolePermissionsMatrixWrap')?.addEventListener('click', e => {
      const grpBtn = e.target.closest('[data-perm-group]');
      if (!grpBtn) return;
      activePermGroupId = grpBtn.getAttribute('data-perm-group') || 'dashboard';
      if ($('permQuickSearchInput')) $('permQuickSearchInput').value = '';
      syncPermPanelFilter();
    });
    $('rolePermissionsMatrixWrap')?.addEventListener('input', e => {
      if (e.target && e.target.id === 'permQuickSearchInput') {
        syncPermPanelFilter();
      }
    });

    $('saveRolePermissionsBtn')?.addEventListener('click', () => {
      askConfirm('क्या आप सभी रोल की परमिशन सेव करना चाहते हैं? (सुपर एडमिन हमेशा फुल चालू रहेगा)', async () => {
        document.querySelectorAll('.perm-check').forEach(chk => {
          const role = chk.getAttribute('data-perm-role');
          const key = chk.getAttribute('data-perm-key');
          if (!role || !key) return;
          const roleDef = getRoleDef(role);
          const roleKey = roleDef ? roleDef.key : role;
          const rowMeta = PERMISSION_ROWS.find(r => r.key === key);
          if (!db.rolePermissions[roleKey]) db.rolePermissions[roleKey] = createDefaultRolePermMap(roleDef ? roleDef.loginScope : 'user');
          if (rowMeta && rowMeta.isModeFlag) {
            db.rolePermissions[roleKey][key] = (roleDef && (roleDef.lockedAllTrue || roleDef.loginScope === 'admin')) ? false : !!chk.checked;
          } else {
            db.rolePermissions[roleKey][key] = (roleDef && roleDef.lockedAllTrue) ? true : !!chk.checked;
          }
        });
        markRolesPendingSync();
        ensureRolesInitialized(db);
        persistLocalSnapshot(db);
        applyThemeAndPermissions();
        if (currentView === 'dashboard') renderDashboardView();
        else if (currentView === 'software') renderSoftwareView();
        syncPermCloudStatusBanner();
        flashScreen('edit');

        if (_cloudFs && _cloudAuth && _cloudAuth.currentUser) {
          clearTimeout(_cloudPushTimer);
          const ok = await pushToFirestore(false, false);
          syncPermCloudStatusBanner();
          if (ok) {
            showToast('✔ सभी रोल की परमिशन लोकल और Cloud (Live पब्लिक मोड) दोनों में सफलतापूर्वक सेव हो गईं!', 4200);
          } else {
            showToast('⚠️ परमिशन लोकल में सेव हैं, पर Cloud पर सेव नहीं हो सकीं: ' + (_cloudLastColError || 'त्रुटि'), 5500);
          }
        } else if (_cloudFs) {
          showToast('⚠️ केवल इसी ब्राउज़र (लोकल) में सेव हुआ! पब्लिक मोड पर लागू करने हेतु ऊपर "Firebase से जोड़ें" बटन से लॉगिन करें।', 5500);
        } else {
          showToast('✔ सभी रोल की परमिशन सफलतापूर्वक सेव हो गईं।');
        }
      });
    });

    // Report Filters & Search
    $('repRefreshCloudBtn')?.addEventListener('click', () => {
      resetWorkshopReportFilters();
      _repAutoPullAttempted = false;
      if (_cloudFs) {
        pullFromFirestore(true, true);
      } else {
        renderWorkshopReportView();
        showToast('✔ फिल्टर रीसेट व रिपोर्ट रिफ्रेश हो गई।');
      }
    });
    $('repSearchInput')?.addEventListener('input', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('repWorkshopFilter')?.addEventListener('change', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('repCityFilter')?.addEventListener('change', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('repStateFilter')?.addEventListener('change', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('repModeFilter')?.addEventListener('change', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('repVisitFilter')?.addEventListener('change', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('wsRepSortSelect')?.addEventListener('change', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('wsRepLimitSelect')?.addEventListener('change', () => { workshopRepPage = 1; renderWorkshopReportView(); });
    $('credSearchInput')?.addEventListener('input', renderCredentialsReportView);

    $('followupSearchInput')?.addEventListener('input', () => { followupRepPage = 1; renderFollowupReportView(); });
    $('followupListFilter')?.addEventListener('change', () => { followupRepPage = 1; renderFollowupReportView(); });
    $('followupSourceFilter')?.addEventListener('change', () => { followupRepPage = 1; renderFollowupReportView(); });
    $('followupAttFilter')?.addEventListener('change', () => { followupRepPage = 1; renderFollowupReportView(); });
    $('followupRegularFilter')?.addEventListener('change', () => { followupRepPage = 1; renderFollowupReportView(); });
    $('followupLimitSelect')?.addEventListener('change', () => { followupRepPage = 1; renderFollowupReportView(); });

    document.addEventListener('submit', async e => {
      if (e.target && e.target.id === 'followupAddForm') {
        e.preventDefault();
        await finalizeFollowupCallCapture();
        const editLogId = ($('fuEditLogId')?.value || '').trim();
        const memberKey = ($('fuTargetKey')?.value || '').trim();
        const mobile = ($('fuTargetMobile')?.value || '').trim();
        const memberName = ($('fuTargetName')?.value || '').trim();
        const type = $('fuTypeSelect')?.value || 'Call';
        const manualOutcome = $('fuOutcomeInput') ? $('fuOutcomeInput').value.trim() : '';
        const nextDate = '';
        const rawNote = ($('fuNoteInput')?.value || '').trim();
        if (!memberKey || !rawNote) return;
        if (!Array.isArray(db.followups)) db.followups = [];

        const analysis = analyzeCallTranscript(rawNote);
        const summaryNote = analysis.summary || rawNote;
        const shouldKeepFull = Boolean(_fuWasCallCaptured || analysis.isCondensed || rawNote.length > 75);
        const fullTranscript = shouldKeepFull ? rawNote : '';
        const resolvedOutcome = manualOutcome || analysis.outcome;
        const durationSec = _fuCallDurationSec || 0;
        const now = new Date();
        let savedLogId = editLogId;

        if (editLogId) {
          const existingLog = db.followups.find(f => f.id === editLogId);
          if (existingLog) {
            existingLog.type = type;
            if (resolvedOutcome) existingLog.outcome = resolvedOutcome;
            existingLog.note = summaryNote;
            if (fullTranscript) existingLog.fullTranscript = fullTranscript;
            else delete existingLog.fullTranscript;
            if (analysis.tags.length) existingLog.analysisTags = analysis.tags;
            if (durationSec > 0) existingLog.callDurationSec = durationSec;
            existingLog.updatedAt = now.toISOString();
          }
        } else {
          const nowDate = getTodayIsoLocal();
          const nowTime = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
          savedLogId = makeUniqueFollowupId();
          const newLog = {
            id: savedLogId,
            memberKey,
            mobile,
            memberName,
            date: nowDate,
            time: nowTime,
            type,
            outcome: resolvedOutcome,
            nextDate,
            note: summaryNote,
            createdBy: (session && (session.name || session.userId)) || 'Admin',
            createdAt: now.toISOString()
          };
          if (fullTranscript) newLog.fullTranscript = fullTranscript;
          if (analysis.tags.length) newLog.analysisTags = analysis.tags;
          if (durationSec > 0) newLog.callDurationSec = durationSec;
          db.followups.push(newLog);
        }

        _fuCallDurationSec = 0;
        _fuWasCallCaptured = false;

        selectedFollowupMemberKey = memberKey;
        saveDB();
        renderFollowupReportView();
        flashScreen(editLogId ? 'edit' : 'save');
        showToast(editLogId ? '✔ पूरी बातचीत व फाइनल रिजल्ट अपडेट हो गया!' : '✔ पूरी बातचीत सेव व फाइनल एनालिसिस रिजल्ट नीचे जुड़ गया!');
        if (_cloudFs && !_cloudQuotaExhausted) {
          clearTimeout(_cloudPushTimer);
          pushToFirestore(false).then(ok => {
            if (!ok && _cloudLastColError && /followups|permission|members|waTemplates/i.test(_cloudLastColError)) {
              renderFollowupReportView();
              showToast('⚠️ फॉलोअप लोकल में सेव है, पर Cloud Rules से ब्लॉक होने के कारण सर्वर पर सिंक नहीं हुआ!', 6000);
            }
          });
        }
      }
    });

    // WhatsApp Text & Media Template Master handlers
    $('resetWaTextTplBtn')?.addEventListener('click', resetWaTextTplForm);
    $('resetWaMediaTplBtn')?.addEventListener('click', resetWaMediaTplForm);
    $('waMediaTplFileInput')?.addEventListener('change', async e => {
      const f = e.target && e.target.files && e.target.files[0];
      if (!f) return;
      try {
        _waMasterDraftFile = await compressImageToDataUrl(f, 900, 0.78);
        renderWaMasterMediaPreview($('waMediaTplPreviewBox'), Object.assign({}, _waMasterDraftFile, { fileUrl: ($('waMediaTplUrlInput')?.value || '').trim() }));
        showToast('✔ फ़ाइल टेम्पलेट के लिए तैयार है!');
      } catch (err) {
        if ($('waMediaTplFileInput')) $('waMediaTplFileInput').value = '';
        showToast('⚠️ ' + (err && err.message ? err.message : 'फ़ाइल लोड नहीं हो सकी।'), 5500);
      }
    });
    $('waTextTplForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editWaTextTplId')?.value || '').trim();
      const code = ($('waTextTplCode')?.value || '').trim().toUpperCase();
      const title = ($('waTextTplTitle')?.value || '').trim();
      const text = ($('waTextTplBody')?.value || '').trim();
      if (!code || !title || !text) {
        showToast('कृपया मैसेज कोड, नाम व टेक्स्ट भरें।');
        return;
      }
      if (!Array.isArray(db.waTextTemplates)) db.waTextTemplates = [];
      const dupCode = db.waTextTemplates.find(t => t && !t.deleted && t.id !== editId && String(t.code || '').trim().toUpperCase() === code);
      if (dupCode) {
        showToast('⚠️ कोड "' + code + '" पहले से मौजूद है — कृपया अलग कोड/नंबर लिखें!');
        $('waTextTplCode')?.focus();
        return;
      }
      const nowIso = new Date().toISOString();
      const rec = {
        id: editId || nextId('WATXT', db.waTextTemplates),
        kind: 'text',
        code,
        title,
        text,
        createdBy: (session && (session.name || session.userId)) || 'Admin',
        updatedAt: nowIso
      };
      if (editId) {
        const idx = db.waTextTemplates.findIndex(x => x.id === editId);
        if (idx >= 0) db.waTextTemplates[idx] = Object.assign({}, db.waTextTemplates[idx], rec);
      } else {
        rec.createdAt = nowIso;
        db.waTextTemplates.push(rec);
      }
      saveDB();
      resetWaTextTplForm();
      renderAdminWaMasterView();
      flashScreen(editId ? 'edit' : 'save');
      showToast('✔ WhatsApp टेक्स्ट मैसेज सेव हो गया!');
    });
    $('waMediaTplForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const editId = ($('editWaMediaTplId')?.value || '').trim();
      const code = ($('waMediaTplCode')?.value || '').trim().toUpperCase();
      const title = ($('waMediaTplTitle')?.value || '').trim();
      const fileUrl = ($('waMediaTplUrlInput')?.value || '').trim();
      if (!code || !title) {
        showToast('कृपया फ़ाइल कोड व नाम भरें।');
        return;
      }
      if (!_waMasterDraftFile && !fileUrl) {
        showToast('कृपया इमेज/फ़ाइल चुनें या मीडिया लिंक URL डालें।');
        return;
      }
      if (!Array.isArray(db.waMediaTemplates)) db.waMediaTemplates = [];
      const dupCode = db.waMediaTemplates.find(m => m && !m.deleted && m.id !== editId && String(m.code || '').trim().toUpperCase() === code);
      if (dupCode) {
        showToast('⚠️ कोड "' + code + '" पहले से मौजूद है — कृपया अलग कोड/नंबर लिखें!');
        $('waMediaTplCode')?.focus();
        return;
      }
      const nowIso = new Date().toISOString();
      const rec = {
        id: editId || nextId('WAMED', db.waMediaTemplates),
        kind: 'media',
        code,
        title,
        fileName: (_waMasterDraftFile && _waMasterDraftFile.name) || '',
        mimeType: (_waMasterDraftFile && _waMasterDraftFile.mimeType) || '',
        fileDataUrl: (_waMasterDraftFile && _waMasterDraftFile.dataUrl) || '',
        fileUrl,
        createdBy: (session && (session.name || session.userId)) || 'Admin',
        updatedAt: nowIso
      };
      if (editId) {
        const idx = db.waMediaTemplates.findIndex(x => x.id === editId);
        if (idx >= 0) db.waMediaTemplates[idx] = Object.assign({}, db.waMediaTemplates[idx], rec);
      } else {
        rec.createdAt = nowIso;
        db.waMediaTemplates.push(rec);
      }
      saveDB();
      resetWaMediaTplForm();
      renderAdminWaMasterView();
      flashScreen(editId ? 'edit' : 'save');
      showToast('✔ WhatsApp फ़ाइल टेम्पलेट सेव हो गया!');
    });

    // Dynamic delegated inputs/changes inside Follow-up Panel
    document.addEventListener('change', async e => {
      const t = e.target;
      if (!t) return;
      if (t.id === 'fuWaTextTplSelect') {
        const mk = t.getAttribute('data-fu-text-tpl') || '';
        activeFuWaTextTplId = t.value || '';
        const tpl = (db.waTextTemplates || []).find(x => x && !x.deleted && x.id === activeFuWaTextTplId);
        const g = getMemberActivityGroups().find(x => x.memberKey === mk) || null;
        if ($('fuWaMsgInput')) {
          if (tpl) {
            const tplFilled = applyWaPlaceholders(tpl.text || '', g);
            const fullMsg = /(?:^\s*(?:dear|hello|hi)\b|^\s*(?:नमस्ते|नमस्कार)(?=\s|,|।|$))/i.test(tplFilled)
              ? tplFilled
              : (getDefaultFuWaGreeting(g) + tplFilled);
            $('fuWaMsgInput').value = fullMsg;
            if (mk) _fuWaDraftTextByMember[mk] = fullMsg;
            showToast(`✔ टेक्स्ट लोड हुआ: [${tpl.code || 'MSG'}] ${tpl.title}`);
          } else {
            const defMsg = getDefaultFuWaGreeting(g);
            $('fuWaMsgInput').value = defMsg;
            if (mk) _fuWaDraftTextByMember[mk] = defMsg;
          }
        }
        return;
      }
      if (t.id === 'fuWaMediaTplSelect') {
        activeFuWaMediaTplId = t.value || '';
        if (activeFuWaMediaTplId) _fuWaLocalFileState = null;
        if ($('fuWaLocalFileInput')) $('fuWaLocalFileInput').value = '';
        const nextMedia = getActiveFuSelectedMedia();
        warmFuMediaPngBlob(nextMedia);
        if ($('fuWaSelectedMediaPreview')) {
          $('fuWaSelectedMediaPreview').innerHTML = renderFuSelectedMediaPreviewHtml(nextMedia);
        }
        if (activeFuWaMediaTplId) {
          const m = (db.waMediaTemplates || []).find(x => x.id === activeFuWaMediaTplId);
          if (m) showToast(`✔ फ़ाइल चयनित: [${m.code || 'FILE'}] ${m.title}`);
        }
        return;
      }
      if (t.id === 'fuWaLocalFileInput') {
        const f = t.files && t.files[0];
        if (!f) return;
        const mime = String(f.type || '').toLowerCase();
        let dataUrl = '';
        if (mime.startsWith('image/')) {
          try {
            const res = await compressImageToDataUrl(f, 1100, 0.85);
            dataUrl = res.dataUrl;
          } catch (err) {
            dataUrl = '';
          }
        }
        activeFuWaMediaTplId = '';
        if ($('fuWaMediaTplSelect')) $('fuWaMediaTplSelect').value = '';
        _fuWaLocalFileState = {
          name: f.name,
          mimeType: mime,
          fileObj: f,
          dataUrl,
          fileUrl: ''
        };
        const nextMedia = getActiveFuSelectedMedia();
        warmFuMediaPngBlob(nextMedia);
        if ($('fuWaSelectedMediaPreview')) {
          $('fuWaSelectedMediaPreview').innerHTML = renderFuSelectedMediaPreviewHtml(nextMedia);
        }
        showToast('✔ डिवाइस फ़ाइल अटैच हुई: ' + f.name);
      }
    });
    document.addEventListener('input', e => {
      if (e.target && e.target.id === 'fuWaMsgInput') {
        const mk = e.target.getAttribute('data-fu-wa-msg') || '';
        if (mk) _fuWaDraftTextByMember[mk] = e.target.value;
      }
    });

    // Settings, 5-Tab System Admin, Maintenance, Backup, Restore & Selective Deletion
    $('adminSettingsForm')?.addEventListener('submit', e => {
      e.preventDefault();
      db.settings = Object.assign({}, db.settings || {}, {
        companySupportName: $('setCompanySupportName')?.value.trim() || '',
        whatsappNumber: $('setWhatsappNumber')?.value.trim() || '',
        upiId: $('setCompanyUpiId')?.value.trim() || db.settings.upiId || '9111999801@ybl',
        companyAddress: $('setCompanyCityAddress')?.value.trim() || '',
        companyTagline: $('setCompanyTagline')?.value.trim() || '',
        emailScriptUrl: $('setEmailScriptUrl')?.value.trim() || '',
        sendWelcomeEmail: !!$('setSendWelcomeEmail')?.checked,
        dashboardBannerStyle: $('setDashBannerStyle')?.value === 'single' ? 'single' : 'two_panel',
        dashboardEventBannerEnabled: $('setDashEventBannerEnabled') ? !!$('setDashEventBannerEnabled').checked : true
      });
      saveDB();
      applyDashboardBannerFromSettings();
      renderCompanyProfileTab();
      renderSoftwareView();
      flashScreen('save');
      showToast('✔ कंपनी प्रोफाइल व सेटिंग्स सफलतापूर्वक सेव हो गईं!');
    });

    const openCompanyBannerSettings = () => {
      activeBackupTab = 'profile';
      navigateTo('backup');
      setTimeout(() => {
        $('companyBannerSettingsBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    };

    $('dashBannerEditQuickBtn')?.addEventListener('click', openCompanyBannerSettings);
    $('dashEventBannerEditQuickBtn')?.addEventListener('click', openCompanyBannerSettings);

    const handleBannerFileChange = async (file, settingKey, maxDim, okMsg) => {
      if (!file) return;
      try {
        const res = await compressImageToDataUrl(file, maxDim, 0.84);
        const dataUrl = (res && res.dataUrl) || '';
        if (!dataUrl) throw new Error('खाली इमेज डेटा');
        db.settings = Object.assign({}, db.settings || {}, { [settingKey]: dataUrl, bannersPendingSync: true });
        saveDB();
        applyDashboardBannerFromSettings();
        renderCompanyProfileTab();
        flashScreen('save');
        showToast(okMsg);
      } catch (err) {
        showToast('❌ बैनर इमेज लोड नहीं हो सकी: ' + (err && err.message ? err.message : 'अज्ञात त्रुटि'));
      }
    };

    $('setDashBannerFile')?.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      handleBannerFileChange(file, 'dashboardBannerDataUrl', 1600, '✔ मुख्य डैशबोर्ड बैनर अपलोड व सेव हो गया!');
    });

    $('setDashSideBannerFile')?.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      handleBannerFileChange(file, 'dashboardSideBannerDataUrl', 1100, '✔ साइड AI POWER बैनर अपलोड व सेव हो गया!');
    });

    $('setDashEventBannerFile')?.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      handleBannerFileChange(file, 'dashboardEventBannerDataUrl', 1400, '✔ स्पेशल ऑफर के नीचे वाला इवेंट बैनर अपलोड व सेव हो गया!');
    });

    $('setDashEventBannerEnabled')?.addEventListener('change', () => {
      const on = !!$('setDashEventBannerEnabled')?.checked;
      db.settings = Object.assign({}, db.settings || {}, { dashboardEventBannerEnabled: on });
      saveDB();
      applyDashboardBannerFromSettings();
      showToast(on ? '✔ स्पेशल ऑफर के नीचे वाला इवेंट बैनर चालू किया गया।' : '✔ स्पेशल ऑफर के नीचे वाला इवेंट बैनर बंद (Hide) किया गया।');
    });

    $('setDashBannerStyle')?.addEventListener('change', () => {
      const styleVal = $('setDashBannerStyle')?.value === 'single' ? 'single' : 'two_panel';
      db.settings = Object.assign({}, db.settings || {}, { dashboardBannerStyle: styleVal });
      saveDB();
      applyDashboardBannerFromSettings();
      showToast(styleVal === 'single' ? '✔ केवल मुख्य बैनर (Full Width) स्टाइल लागू हो गया।' : '✔ दोनों बैनर (साइड AI POWER + मुख्य बैनर) स्टाइल लागू हो गया।');
    });

    $('resetDashBannerBtn')?.addEventListener('click', () => {
      askConfirm('क्या आप सभी कस्टम बैनर हटाकर डिफ़ॉल्ट डैशबोर्ड बैनर वापस सेट करना चाहते हैं?', () => {
        db.settings = Object.assign({}, db.settings || {}, {
          dashboardBannerDataUrl: '',
          dashboardSideBannerDataUrl: '',
          dashboardEventBannerDataUrl: '',
          dashboardEventBannerEnabled: true,
          bannersPendingSync: true
        });
        saveDB();
        applyDashboardBannerFromSettings();
        renderCompanyProfileTab();
        flashScreen('save');
        showToast('✔ डिफ़ॉल्ट डैशबोर्ड बैनर वापस सेट हो गए।');
      });
    });

    // Online Registration Master Controls & Presets
    const saveAndSyncRegMaster = (toastMsg, reRenderMaster) => {
      db.registrationMaster = normalizeRegistrationMasterConfig(db.registrationMaster);
      saveDB();
      applyRegistrationMasterConfig();
      syncRegistrationView(null);
      if (reRenderMaster) renderAdminRegMasterView();
      if (toastMsg) showToast(toastMsg);
    };

    $('regmPresetFullBtn')?.addEventListener('click', () => {
      db.registrationMaster = getDefaultRegistrationMaster();
      saveAndSyncRegMaster('✔ ऑनलाइन रजिस्ट्रेशन के सभी फ़ील्ड व विकल्प चालू (डिफ़ॉल्ट) हो गए।', true);
      flashScreen('save');
    });

    $('regmPresetMinimalBtn')?.addEventListener('click', () => {
      const minCfg = getDefaultRegistrationMaster();
      ['studio', 'address', 'clientCity', 'clientState', 'email', 'businessType'].forEach(k => {
        minCfg.fields[k].show = false;
        minCfg.fields[k].req = false;
      });
      minCfg.showCredentialsBox = false;
      minCfg.showWorkshopBox = false;
      db.registrationMaster = minCfg;
      saveAndSyncRegMaster('✔ छोटा फॉर्म (केवल नाम व मोबाइल) लागू हो गया।', true);
      flashScreen('save');
    });

    $('regMasterContent')?.addEventListener('change', e => {
      const t = e.target;
      if (!t) return;
      const cfg = getRegMasterCfg();
      const boolKey = t.getAttribute('data-regm-bool');
      if (boolKey && boolKey in cfg) {
        cfg[boolKey] = !!t.checked;
        saveAndSyncRegMaster('✔ ऑनलाइन रजिस्ट्रेशन सेटिंग अपडेट हुई।', boolKey === 'formEnabled' || boolKey === 'allowPassFeature');
        return;
      }
      const fShowKey = t.getAttribute('data-regm-field-show');
      if (fShowKey && cfg.fields[fShowKey]) {
        cfg.fields[fShowKey].show = !!t.checked;
        saveAndSyncRegMaster('✔ फ़ील्ड सेटिंग सेव हो गई।', true);
        return;
      }
      const fReqKey = t.getAttribute('data-regm-field-req');
      if (fReqKey && cfg.fields[fReqKey]) {
        cfg.fields[fReqKey].req = !!t.checked;
        saveAndSyncRegMaster('✔ अनिवार्य फ़ील्ड सेटिंग सेव हो गई।', false);
        return;
      }
      const bizKey = t.getAttribute('data-regm-biz');
      if (bizKey && bizKey in cfg.bizOptions) {
        cfg.bizOptions[bizKey] = !!t.checked;
        saveAndSyncRegMaster('✔ Business Type विकल्प अपडेट हुआ।', true);
        return;
      }
      if (t.id === 'regmDefaultState') {
        cfg.defaultState = t.value || 'CHHATTISGARH';
        saveAndSyncRegMaster('✔ डिफ़ॉल्ट राज्य सेव हुआ।', false);
        return;
      }
      if (t.id === 'regmDefaultWsSelect') {
        cfg.defaultWorkshopId = t.value || '';
        saveAndSyncRegMaster('✔ डिफ़ॉल्ट वर्कशॉप सेव हुई।', false);
        return;
      }
      if (t.id === 'regmPausedMsgInput') {
        cfg.pausedMessage = t.value.trim() || getDefaultRegistrationMaster().pausedMessage;
        saveAndSyncRegMaster('✔ संदेश सेव हुआ।', false);
      }
    });

    $('regMasterContent')?.addEventListener('click', e => {
      const catBtn = e.target.closest('[data-regm-toggle-cat]');
      if (catBtn) {
        const cid = catBtn.getAttribute('data-regm-toggle-cat');
        const cat = (db.categories || []).find(c => c.id === cid);
        if (cat) {
          cat.enabled = cat.enabled === false;
          saveDB();
          renderAdminRegMasterView();
          renderDashboardView();
          renderWorkshopsView();
          syncRegistrationView(null);
          showToast(`✔ कैटेगरी "${cat.name}" ${cat.enabled ? 'चालू' : 'बंद'} की गई।`);
        }
        return;
      }
      const wsBtn = e.target.closest('[data-regm-toggle-ws]');
      if (wsBtn) {
        const wid = wsBtn.getAttribute('data-regm-toggle-ws');
        const ws = getWorkshopById(wid);
        if (ws) {
          ws.status = isWsOpen(ws) ? 'Closed' : 'Open';
          saveDB();
          renderAdminRegMasterView();
          renderDashboardView();
          renderWorkshopsView();
          syncRegistrationView(null);
          showToast(`✔ वर्कशॉप "${ws.city} (${ws.title})" अब ${ws.status === 'Open' ? 'चालू (Open)' : 'बंद (Closed)'} है।`);
        }
      }
    });

    $('testBrevoEmailBtn')?.addEventListener('click', () => {
      const toEmail = ($('testBrevoEmailInput')?.value || '').trim() || 'anshcolorlab.digital@gmail.com';
      const outEl = $('testBrevoEmailResult');
      if (outEl) {
        outEl.style.color = '#1e3a8a';
        outEl.textContent = '⏳ Brevo टेस्ट ईमेल भेजा जा रहा है (' + toEmail + ')...';
      }
      sendAppsScriptEmail({
        type: 'test',
        email: toEmail,
        name: 'Admin Test',
        userId: 'admin',
        pin: 'TEST',
        companyName: db.settings?.companySupportName || 'ANSH COLOR LAB'
      }).then(res => {
        if (!outEl) return;
        if (res && res.sent) {
          outEl.style.color = '#166534';
          outEl.textContent = '✔ Brevo ईमेल सफलतापूर्वक भेजा गया! (' + toEmail + ') — कृपया इनबॉक्स/स्पैम जांचें।';
          showToast('✔ टेस्ट ईमेल भेज दिया गया!');
        } else {
          outEl.style.color = '#b91c1c';
          outEl.textContent = '❌ ईमेल नहीं भेजा जा सका: ' + ((res && res.reason) || 'अज्ञात त्रुटि');
        }
      });
    });

    document.querySelectorAll('#backupModuleTabs [data-bktab]').forEach(btn => {
      btn.addEventListener('click', () => switchBackupModuleTab(btn.getAttribute('data-bktab')));
    });

    // Tab 2: Backup Date Pills, Presets & Checkboxes
    $('bkRangePills')?.addEventListener('click', e => {
      const pill = e.target.closest('[data-bkrange]');
      if (!pill) return;
      bkRangeMode = pill.getAttribute('data-bkrange') || 'all';
      renderExcelBackupTab();
    });
    $('bkDateFrom')?.addEventListener('change', renderExcelBackupTab);
    $('bkDateTo')?.addEventListener('change', renderExcelBackupTab);

    $('bkPresetPills')?.addEventListener('click', e => {
      const p = e.target.closest('[data-bkpreset]');
      if (!p) return;
      const preset = p.getAttribute('data-bkpreset');
      bkCheckedKeys.clear();
      BACKUP_HEAD_DEFS.forEach(d => {
        if (preset === 'all') bkCheckedKeys.add(d.key);
        else if (preset === 'tx' && d.group === 'tx') bkCheckedKeys.add(d.key);
        else if (preset === 'master' && (d.group === 'master' || d.key === 'helpRequests' || d.key === 'settings')) bkCheckedKeys.add(d.key);
        else if (preset === 'report' && d.reportOnly) bkCheckedKeys.add(d.key);
        else if (preset === 'tx_master' && !d.reportOnly) bkCheckedKeys.add(d.key);
      });
      renderExcelBackupTab();
    });

    $('bkTab-backup')?.addEventListener('change', e => {
      const chk = e.target.closest('[data-bkchk]');
      if (!chk) return;
      const k = chk.getAttribute('data-bkchk');
      if (chk.checked) bkCheckedKeys.add(k);
      else bkCheckedKeys.delete(k);
      chk.closest('.bk-check-item')?.classList.toggle('unchecked', !chk.checked);
      if ($('exportSelectedExcelBtn')) {
        $('exportSelectedExcelBtn').textContent = `📗 Download Multi-Sheet Excel Backup (.xlsx — ${bkCheckedKeys.size} हेड्स)`;
      }
    });

    $('exportSelectedExcelBtn')?.addEventListener('click', () => exportExcelScope('selected'));
    $('downloadSampleTemplateBtn')?.addEventListener('click', downloadSampleRestoreTemplate);
    $('restoreDownloadTemplateBtn')?.addEventListener('click', downloadSampleRestoreTemplate);

    // Tab 3: Restore Controls + Drag & Drop
    $('resDateRangeMode')?.addEventListener('change', renderExcelRestoreTab);
    const dropZone = $('restoreDropZone');
    if (dropZone) {
      ['dragenter', 'dragover'].forEach(evt => {
        dropZone.addEventListener(evt, e => { e.preventDefault(); e.stopPropagation(); dropZone.classList.add('dragover'); });
      });
      ['dragleave', 'drop'].forEach(evt => {
        dropZone.addEventListener(evt, e => { e.preventDefault(); e.stopPropagation(); dropZone.classList.remove('dragover'); });
      });
      dropZone.addEventListener('drop', e => {
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) handleUniversalBackupImport(f);
      });
    }

    // Tab 4: Selective Deletion Date Pills, Presets & Checkboxes
    $('delRangePills')?.addEventListener('click', e => {
      const pill = e.target.closest('[data-delrange]');
      if (!pill) return;
      delRangeMode = pill.getAttribute('data-delrange') || 'all';
      renderSelectiveDeleteTab();
    });
    $('delDateFrom')?.addEventListener('change', renderSelectiveDeleteTab);
    $('delDateTo')?.addEventListener('change', renderSelectiveDeleteTab);

    $('delPresetPills')?.addEventListener('click', e => {
      const p = e.target.closest('[data-delpreset]');
      if (!p) return;
      const preset = p.getAttribute('data-delpreset');
      delCheckedKeys.clear();
      BACKUP_HEAD_DEFS.filter(d => !d.reportOnly).forEach(d => {
        if (preset === 'all') delCheckedKeys.add(d.key);
        else if (preset === 'tx' && d.group === 'tx') delCheckedKeys.add(d.key);
        else if (preset === 'master' && d.group === 'master') delCheckedKeys.add(d.key);
        else if (preset === 'tx_help' && (d.group === 'tx' || d.key === 'helpRequests')) delCheckedKeys.add(d.key);
      });
      renderSelectiveDeleteTab();
    });

    $('bkTab-delete')?.addEventListener('change', e => {
      const chk = e.target.closest('[data-delchk]');
      if (!chk) return;
      const k = chk.getAttribute('data-delchk');
      if (chk.checked) delCheckedKeys.add(k);
      else delCheckedKeys.delete(k);
      renderSelectiveDeleteTab();
    });

    $('deleteSelectedDataBtn')?.addEventListener('click', executeSelectiveDeletion);

    // Tab 1: Maintenance Mode Delegated Clicks
    $('bkTab-maintenance')?.addEventListener('click', e => {
      if (e.target.closest('#maintStartBtn')) turnOnMaintenanceMode();
      else if (e.target.closest('#maintRestoreSnapBtn')) turnOffAndRestoreMaintenance();
      else if (e.target.closest('#maintCommitExitBtn')) commitAndExitMaintenance();
    });

    $('importUniversalBackupInput')?.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      handleUniversalBackupImport(file);
      e.target.value = '';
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
          flashScreen('save');
          showToast('✔ बैकअप सफलतापूर्वक रीस्टोर हो गया!');
        } catch (err) {
          showToast('अमान्य JSON बैकअप फ़ाइल।');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('restoreSampleDataBtn')?.addEventListener('click', () => {
      askConfirm('🔄 क्या आप वाकई पूरा डेटाबेस डिफ़ॉल्ट सैंपल डेटा पर रीसेट करना चाहते हैं?', () => {
        db = createDefaultData();
        saveDB(db);
        applyThemeAndPermissions();
        renderCurrentView();
        flashScreen('save');
        showToast('✔ सैंपल डेटा रीस्टोर हो गया।');
      });
    });

    $('clearDemoDataBtn')?.addEventListener('click', () => {
      askConfirm('⚠️ चेतावनी: क्या आप वाकई सभी रजिस्ट्रेशन, खर्च, स्टाफ पेमेंट और लेनदेन डेटा साफ करना चाहते हैं?', () => {
        db.registrations = [];
        db.expenses = [];
        db.staffPayments = [];
        db.ledger = [];
        db.helpRequests = [];
        saveDB(db);
        renderCurrentView();
        flashScreen('delete');
        showToast('✔ क्लाइंट व लेनदेन डेटा साफ कर दिया गया।');
      });
    });

    // Unified Portal Login Refresh & Single Form Handler (Users, Staff, Manager, Admin & Super Admin)
    $('refreshLoginFormBtn')?.addEventListener('click', () => {
      $('userPortalLoginForm')?.reset();
      $('portalLoginError')?.classList.add('hidden');
      $('forgotPasswordBox')?.classList.add('hidden');
      $('forgotEmailStatus')?.classList.add('hidden');
      if ($('forgotEmailStatus')) $('forgotEmailStatus').textContent = '';
      showToast('✔ लॉगिन फॉर्म का डेटा साफ़ (रिफ्रेश) हो गया।');
    });

    async function pullPublicAdminStateBeforeLogin() {
      if (!_cloudFs) return;
      try {
        const snap = await Promise.race([
          _cloudFs.collection('portal_public').doc('state').get(),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))
        ]);
        if (snap && snap.exists) {
          const d = snap.data() || {};
          applyPublicStateSnapshot(d, false);
          persistLocalSnapshot(db);
        }
      } catch (e) { }
    }

    async function tryAdminLoginCredentials(uid, pwd) {
      await pullPublicAdminStateBeforeLogin();
      const uidLower = String(uid || '').trim().toLowerCase();
      const pwdStr = String(pwd || '').trim();
      const cloudVerifiers = Array.isArray(db.settings && db.settings.adminAuthVerifiers)
        ? db.settings.adminAuthVerifiers
        : [];
      const cloudMatch = cloudVerifiers.find(v => String(v.userId || '').toLowerCase() === uidLower);
      const localRec = (db.admins || []).find(
        a => (cloudMatch && cloudMatch.id && a.id === cloudMatch.id) || String(a.userId || a.username || '').toLowerCase() === uidLower
      );
      if (localRec && localRec._localPendingSync) {
        if (String(localRec.password) === pwdStr) return localRec;
        return null;
      }
      if (cloudVerifiers.length > 0 && cloudMatch) {
        const existingIdx = db.admins.findIndex(
          a => (cloudMatch.id && a.id === cloudMatch.id) || String(a.userId || a.username || '').toLowerCase() === uidLower
        );
        const existingRec = existingIdx >= 0 ? db.admins[existingIdx] : null;
        if (existingRec && String(existingRec.updatedAt || '') > String(cloudMatch.updatedAt || '')) {
          if (String(existingRec.password) === pwdStr) return existingRec;
          return null;
        }
        if (hashAdminPassword(pwdStr, cloudMatch.salt) !== cloudMatch.hash) {
          return null;
        }
        const preferredRole = (existingRec && existingRec.role && existingRec.role !== 'Admin' && cloudMatch.role === 'Admin' && !cloudMatch.updatedAt)
          ? existingRec.role
          : (cloudMatch.role || (existingRec && existingRec.role) || 'Admin');
        const syncedAdmin = {
          id: cloudMatch.id || (existingRec ? existingRec.id : 'ADM-1'),
          name: cloudMatch.name || (existingRec ? existingRec.name : 'मुख्य एडमिन (SD ALBUM)'),
          mobile: cloudMatch.mobile || (existingRec ? existingRec.mobile || '' : ''),
          userId: cloudMatch.userId || uid,
          password: pwdStr,
          role: preferredRole,
          city: cloudMatch.city || '',
          updatedAt: cloudMatch.updatedAt || new Date().toISOString()
        };
        if (existingIdx >= 0) db.admins[existingIdx] = Object.assign({}, db.admins[existingIdx], syncedAdmin);
        else db.admins.unshift(syncedAdmin);
        saveDB(db);
        return syncedAdmin;
      }
      if (cloudVerifiers.length > 0) {
        const cloudUpdatedAt = String((db.settings && db.settings.adminAuthUpdatedAt) || '');
        const localNew = db.admins.find(
          a => String(a.userId || a.username || '').toLowerCase() === uidLower
            && String(a.password) === pwdStr
            && String(a.updatedAt || '') > cloudUpdatedAt
        );
        return localNew || null;
      }
      return db.admins.find(
        a => String(a.userId || a.username || '').toLowerCase() === uidLower && String(a.password) === pwdStr
      ) || null;
    }

    $('userPortalLoginForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const uid = $('portalUserId').value.trim();
      const pwd = $('portalPassword').value.trim();
      const errBox = $('portalLoginError');
      errBox?.classList.add('hidden');

      // 1. Check User Master accounts (Super Admin, Admin, Manager/Promoter, Staff, Workshop Admin, Custom Roles)
      const adm = await tryAdminLoginCredentials(uid, pwd);
      if (adm && !/^(dealer|डीलर)/i.test(String(adm.role || '').trim())) {
        const permRole = resolvePermissionRoleFromUserRole(adm.role);
        const roleLbl = formatUserMasterRoleLabel(adm.role);
        _repAutoPullAttempted = false;
        saveSession({ role: permRole, adminRoleLabel: adm.role || permRole, authSource: 'user_master', id: adm.id, userId: adm.userId, name: adm.name });
        applyThemeAndPermissions();
        navigateTo(getHomeViewForCurrentSession());
        if (!_cloudFullPublicColsLoaded && _cloudFs) {
          pullFromFirestore(false, true);
        }
        if (isAdminOrSuper(permRole) && _cloudAuth && !_cloudAuth.currentUser) {
          showToast(`✔ ${roleLbl} लॉगिन सफल! (पूरा क्लाउड डेटा सिंक करने हेतु बैकअप व सेटिंग्स में Firebase लॉगिन करें)`, 4600);
        } else {
          showToast(`✔ ${roleLbl} लॉगिन सफल: ${adm.name}`);
        }
        return;
      }

      // 2. Check registered Member / End User (10-digit mobile + 4-digit PIN)
      if (/^\d{10}$/.test(uid)) {
        await syncCloudRecordsForMobile(uid);
      }
      const eu = db.registrations.find(
        r => (r.userId === uid || r.mobile === uid) && String(r.pin) === pwd
      ) || (db.members || []).find(
        m => (m.userId === uid || m.mobile === uid) && String(m.pin) === pwd && m.status !== 'Inactive'
      );
      if (eu) {
        saveSession({ role: 'End User', id: eu.id, userId: eu.userId || eu.mobile, mobile: eu.mobile, name: eu.name });
        applyThemeAndPermissions();
        navigateTo(getHomeViewForCurrentSession());
        showToast('✔ मेंबर लॉगिन सफल: ' + eu.name);
        return;
      }

      if (errBox) {
        errBox.textContent = 'गलत यूज़र ID या पासवर्ड/PIN! कृपया पुनः जाँचें।';
        errBox.classList.remove('hidden');
      }
    });

    // Change Password / PIN in User Portal
    $('euChangePinForm')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!session || session.role !== 'End User') return;
      const reg = db.registrations.find(r => r.id === session.id || r.mobile === session.mobile)
        || (db.members || []).find(m => m.id === session.id || m.mobile === session.mobile);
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
      const mob = String(reg.mobile || session.mobile || '').trim();
      reg.pin = newP;
      if (mob) {
        (db.registrations || []).forEach(r => { if (String(r.mobile || '').trim() === mob) r.pin = newP; });
        (db.members || []).forEach(m => { if (String(m.mobile || '').trim() === mob) m.pin = newP; });
      }
      saveDB();
      $('euChangePinForm').reset();
      renderUserPortalView();
      showToast('✔ आपका 4-अंक PIN सफलतापूर्वक बदल गया।');
    });

    $('euProfileForm')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!session || session.role !== 'End User') return;
      const mob = String(session.mobile || session.userId || '').replace(/\D/g, '').slice(-10);
      const newEmail = ($('euProfEmail')?.value || '').trim();
      const newStudio = ($('euProfStudio')?.value || '').trim();
      const newCity = ($('euProfCity')?.value || '').trim();
      const newState = ($('euProfState')?.value || '').trim().toUpperCase();
      const newAddr = ($('euProfAddress')?.value || '').trim();
      (db.registrations || []).forEach(r => {
        if (r.id === session.id || (mob && String(r.mobile || '').trim() === mob)) {
          if (newEmail !== '') r.email = newEmail;
          if (newStudio !== '') r.studio = newStudio;
          if (newCity) r.clientCity = newCity;
          if (newState) r.state = newState;
          if (newAddr) r.address = newAddr;
        }
      });
      (db.members || []).forEach(m => {
        if (m.id === session.id || (mob && String(m.mobile || '').trim() === mob)) {
          if (newEmail !== '') m.email = newEmail;
          if (newStudio !== '') m.studio = newStudio;
          if (newCity) m.clientCity = newCity;
          if (newState) m.state = newState;
          if (newAddr) m.address = newAddr;
          m.updatedAt = new Date().toISOString();
        }
      });
      syncMembersFromRegistrations(db, true);
      saveDB();
      renderUserPortalView();
      flashScreen('save');
      showToast('✔ आपकी प्रोफ़ाइल (ईमेल / स्टूडियो / पता) सफलतापूर्वक अपडेट हो गई!');
    });

    async function signInFirebaseAdminWithCreds(em, pw, statusEl, forcePushPending) {
      if (!em || !pw) {
        showToast('कृपया Firebase Admin ईमेल व पासवर्ड दर्ज करें।');
        return false;
      }
      if (!_cloudAuth) {
        showToast('Firebase क्लाउड केवल https:// लाइव साइट (या ऑनलाइन मोड) पर उपलब्ध है।');
        return false;
      }
      try {
        await _cloudAuth.signInWithEmailAndPassword(em, pw);
        if (statusEl) statusEl.textContent = '✅ Firebase Auth सफल (' + em + ') — अब फुल एडमिन सिंक चालू है!';
        if (_cloudPullPromise) {
          await _cloudPullPromise;
        } else if (Date.now() - _lastPullAt > 2500) {
          await pullFromFirestore(false);
        }
        if (hasLocalPendingRoleOrPermSync() || (db.settings && db.settings.bannersPendingSync)) {
          await pushToFirestore(true, false);
        } else if (forcePushPending) {
          showToast('✔ Firebase क्लाउड लॉगिन सफल व सभी परमिशन Cloud पर सिंक हैं!', 4200);
        } else {
          showToast('✔ Firebase क्लाउड लॉगिन सफल!');
        }
        syncPermCloudStatusBanner();
        return true;
      } catch (err) {
        if (statusEl) statusEl.textContent = '❌ लॉगिन त्रुटि: ' + (err && err.message ? err.message : 'अमान्य विवरण');
        showToast('❌ Firebase Auth विफल: ' + (err && err.message ? err.message : 'त्रुटि'), 4500);
        return false;
      }
    }

    $('permCloudSyncBanner')?.addEventListener('click', async e => {
      if (e.target.closest('#permFbLoginBtn')) {
        const em = ($('permFbEmail')?.value || '').trim();
        const pw = ($('permFbPass')?.value || '').trim();
        if ($('fbAdminEmailInput') && em) $('fbAdminEmailInput').value = em;
        await signInFirebaseAdminWithCreds(em, pw, $('fbAdminAuthStatus'), true);
      } else if (e.target.closest('#permSyncNowBtn')) {
        await pushToFirestore(true, false);
        syncPermCloudStatusBanner();
      }
    });

    $('cloudPullNowBtn')?.addEventListener('click', () => pullFromFirestore(true, true));
    $('cloudPushNowBtn')?.addEventListener('click', () => pushToFirestore(true, false));
    $('fbAdminAuthBtn')?.addEventListener('click', () => {
      const em = ($('fbAdminEmailInput')?.value || '').trim();
      const pw = ($('fbAdminPassInput')?.value || '').trim();
      signInFirebaseAdminWithCreds(em, pw, $('fbAdminAuthStatus'), false);
    });

    $('dlrChangePassForm')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!isDealerPartnerSession()) return;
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

    // Forgot Password Box, Rich WhatsApp Details, Email & Admin Dashboard Message Dispatch
    $('forgotPasswordBtn')?.addEventListener('click', () => {
      $('forgotPasswordBox')?.classList.toggle('hidden');
      const typedUid = ($('portalUserId')?.value || '').trim();
      if (typedUid && $('forgotLookupInput') && !$('forgotLookupInput').value.trim()) {
        $('forgotLookupInput').value = typedUid;
      }
      const matched = findPartyByLookup($('forgotLookupInput')?.value);
      if (matched) {
        if ($('forgotGuestName') && !$('forgotGuestName').value) $('forgotGuestName').value = matched.name || '';
        if ($('forgotGuestCity') && !$('forgotGuestCity').value) $('forgotGuestCity').value = matched.city || '';
        if ($('forgotGuestEmail') && !$('forgotGuestEmail').value && matched.email) $('forgotGuestEmail').value = matched.email;
      }
    });

    $('forgotLookupInput')?.addEventListener('input', () => {
      const rawQ = String($('forgotLookupInput').value || '').replace(/\D/g, '');
      if (rawQ.length === 10 && !_cloudFullPublicColsLoaded && !_queriedMobilesCache[rawQ]) {
        syncCloudRecordsForMobile(rawQ).then(ok => {
          if (ok) $('forgotLookupInput')?.dispatchEvent(new Event('input'));
        });
      }
      const matched = findPartyByLookup($('forgotLookupInput').value);
      if (matched) {
        if ($('forgotGuestName')) $('forgotGuestName').value = matched.name || '';
        if ($('forgotGuestCity')) $('forgotGuestCity').value = matched.city || '';
        if ($('forgotGuestEmail')) $('forgotGuestEmail').value = matched.email || '';
      }
    });

    function resolveForgotContext() {
      const rawQ = ($('forgotLookupInput')?.value || $('portalUserId')?.value || '').trim();
      const found = findPartyByLookup(rawQ);
      const gName = ($('forgotGuestName')?.value || '').trim();
      const gCity = ($('forgotGuestCity')?.value || '').trim();
      const gEmail = ($('forgotGuestEmail')?.value || '').trim();
      const digits = rawQ.replace(/\D/g, '');
      return {
        rawQ,
        found,
        name: (found && found.name) || gName || 'अज्ञात / पोर्टल यूज़र',
        mobile: (found && found.mobile) || (digits.length === 10 ? digits : rawQ) || '-',
        city: (found && found.city) || gCity || '-',
        address: (found && found.address) || '',
        studio: (found && found.studio) || '',
        email: gEmail || (found && found.email) || '',
        dbHasEmail: !!(found && found.email),
        userId: (found && found.userId) || rawQ || '-',
        pin: (found && found.pin) || ''
      };
    }

    $('forgotWhatsappBtn')?.addEventListener('click', () => {
      const status = $('forgotEmailStatus');
      const ctx = resolveForgotContext();
      if (!ctx.rawQ && !ctx.found && ctx.name === 'अज्ञात / पोर्टल यूज़र') {
        if (status) {
          status.className = 'status-box alert-danger';
          status.classList.remove('hidden');
          status.textContent = 'कृपया ऊपर अपना मोबाइल नंबर / User ID और नाम-पता डालें ताकि पूरी डिटेल के साथ WhatsApp व एडमिन संदेश भेजा जा सके।';
        }
        $('forgotLookupInput')?.focus();
        return;
      }

      const waLines = [
        'नमस्ते, मैं अपना AI POWER ALBUM पोर्टल पासवर्ड / पिन भूल गया हूँ, कृपया सहायता करें।',
        '--- कस्टमर विवरण ---',
        'नाम: ' + ctx.name,
        'मोबाइल नंबर: ' + ctx.mobile,
        'शहर / पता: ' + ctx.city + (ctx.address ? ' — ' + ctx.address : '')
      ];
      if (ctx.studio) waLines.push('स्टूडियो / फर्म: ' + ctx.studio);
      waLines.push('यूज़र ID: ' + ctx.userId);
      if (ctx.email) waLines.push('ईमेल आईडी: ' + ctx.email + (ctx.dbHasEmail ? '' : ' (यूज़र द्वारा दिया गया)'));

      logSupportOrForgotMessage({
        name: ctx.name,
        mobile: ctx.mobile,
        city: ctx.city,
        email: ctx.email,
        userId: ctx.userId,
        type: 'पासवर्ड सहायता (Forgot PIN)',
        channel: 'WhatsApp + Login Portal',
        message: `पासवर्ड / पिन भूल गए सहायता अनुरोध (${ctx.name} · मो. ${ctx.mobile} · शहर: ${ctx.city}${ctx.email ? ' · ईमेल: ' + ctx.email : ''})`
      });

      if (status) {
        status.className = 'status-box alert-success';
        status.classList.remove('hidden');
        status.textContent = '✔ आपका पासवर्ड सहायता संदेश व ईमेल विवरण एडमिन के सहायता इनबॉक्स में भी दर्ज हो गया है और कंपनी WhatsApp पर खुल रहा है।';
      }
      window.open('https://wa.me/' + db.settings.whatsappNumber + '?text=' + encodeURIComponent(waLines.join('\n')), '_blank');
    });

    $('forgotAdminMsgBtn')?.addEventListener('click', () => {
      const status = $('forgotEmailStatus');
      const ctx = resolveForgotContext();
      if (!ctx.rawQ && !ctx.found && ctx.name === 'अज्ञात / पोर्टल यूज़र') {
        if (status) {
          status.className = 'status-box alert-danger';
          status.classList.remove('hidden');
          status.textContent = 'कृपया ऊपर अपना मोबाइल नंबर या User ID दर्ज करें।';
        }
        $('forgotLookupInput')?.focus();
        return;
      }
      logSupportOrForgotMessage({
        name: ctx.name,
        mobile: ctx.mobile,
        city: ctx.city,
        email: ctx.email,
        userId: ctx.userId,
        type: 'पासवर्ड सहायता (Forgot PIN)',
        channel: 'Portal Inbox',
        message: `पासवर्ड / पिन पुनः प्राप्त करने हेतु अनुरोध (${ctx.name} · मो. ${ctx.mobile} · शहर: ${ctx.city}${ctx.email ? ' · ईमेल: ' + ctx.email : ''})`
      });
      if (status) {
        status.className = 'status-box alert-success';
        status.classList.remove('hidden');
        status.textContent = '✔ आपका पासवर्ड सहायता संदेश' + (ctx.email ? ' (ईमेल: ' + ctx.email + ' सहित)' : '') + ' सीधे एडमिन सहायता इनबॉक्स में भेज दिया गया है। कंपनी/एडमिन शीघ्र आपसे संपर्क करेंगे।';
      }
      flashScreen('edit');
    });

    $('forgotSendEmailBtn')?.addEventListener('click', () => {
      const q = ($('forgotLookupInput')?.value || '').trim().toLowerCase();
      const typedEmail = ($('forgotGuestEmail')?.value || '').trim();
      const status = $('forgotEmailStatus');
      if (!status) return;
      status.classList.remove('hidden', 'alert-success', 'alert-danger');

      if (!q) {
        status.className = 'status-box alert-danger';
        status.textContent = 'कृपया अपना मोबाइल नंबर, User ID या ईमेल दर्ज करें।';
        return;
      }

      const found = findPartyByLookup(q);
      if (!found || !found.email) {
        const fallbackMob = found ? found.mobile : q;
        logSupportOrForgotMessage({
          name: (found && found.name) || ($('forgotGuestName')?.value || '').trim() || 'अज्ञात यूज़र',
          mobile: fallbackMob,
          city: (found && found.city) || ($('forgotGuestCity')?.value || '').trim() || '-',
          email: typedEmail,
          userId: (found && found.userId) || q,
          type: 'पासवर्ड सहायता (Forgot PIN)',
          channel: typedEmail ? 'Email Update + Forgot PIN' : 'Email Lookup Missing',
          message: typedEmail
            ? `डेटाबेस में ईमेल दर्ज नहीं था — यूज़र द्वारा दिया नया ईमेल (${typedEmail}) अपडेट व पासवर्ड सहायता अनुरोध (${fallbackMob})`
            : `ईमेल आईडी डेटाबेस में दर्ज नहीं होने के कारण पासवर्ड अनुरोध (${fallbackMob})`
        });
        status.className = 'status-box alert-danger';
        status.textContent = typedEmail
          ? `आपका ईमेल (${typedEmail}) अभी डेटाबेस में रजिस्टर्ड नहीं था — आपका अनुरोध इस नए ईमेल आईडी के साथ एडमिन पैनल में भेज दिया गया है। एडमिन इसे जोड़कर पासवर्ड भेज देंगे, या तुरंत WhatsApp करें।`
          : 'आपका ईमेल आईडी डेटाबेस में दर्ज नहीं है। ऊपर ईमेल बॉक्स में अपना ईमेल लिखकर एडमिन डैशबोर्ड / WhatsApp पर भेजें या कंपनी से संपर्क करें।';
        return;
      }
      logSupportOrForgotMessage({
        name: found.name,
        mobile: found.mobile,
        city: found.city,
        email: found.email,
        userId: found.userId,
        type: 'पासवर्ड सहायता (Forgot PIN)',
        channel: 'Email Request',
        message: `रजिस्टर्ड ईमेल (${maskEmail(found.email)}) पर पासवर्ड भेजने का अनुरोध`
      });
      status.className = 'status-box alert-success';
      status.textContent = '⏳ आपके रजिस्टर्ड ईमेल आईडी (' + maskEmail(found.email) + ') में पासवर्ड भेजा जा रहा है...';
      sendAppsScriptEmail({
        type: 'forgot',
        email: found.email,
        name: found.name,
        userId: found.userId,
        pin: found.pin,
        companyName: db.settings.companySupportName
      }).then(mailRes => {
        if (mailRes && mailRes.sent) {
          status.className = 'status-box alert-success';
          status.textContent = '✔ आपके रजिस्टर्ड ईमेल आईडी (' + maskEmail(found.email) + ') पर पासवर्ड भेज दिया गया है! कृपया इनबॉक्स / स्पैम फ़ोल्डर जांचें।';
        } else {
          status.className = 'status-box alert-danger';
          status.textContent = '⚠️ ईमेल भेजने में समस्या आई (' + ((mailRes && mailRes.reason) || 'त्रुटि') + ') — आपका अनुरोध एडमिन डैशबोर्ड पर दर्ज है, कृपया WhatsApp करें।';
        }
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

      const trigBtn = target.closest('[data-trigger]');
      if (trigBtn) {
        const targetId = trigBtn.getAttribute('data-trigger');
        if (targetId) $(targetId)?.click();
        return;
      }

      const jumpBtn = target.closest('[data-jump]');
      if (jumpBtn) {
        navigateTo(jumpBtn.getAttribute('data-jump'));
        return;
      }

      const openGrpBtn = target.closest('[data-open-group]');
      if (openGrpBtn) {
        const gName = openGrpBtn.getAttribute('data-open-group');
        const items = getGroupPermittedItems(gName);
        if (items.length) {
          navigateTo(items[0].view);
        }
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

      const sharePassImgBtn = target.closest('[data-share-pass-img]');
      if (sharePassImgBtn) {
        const rid = sharePassImgBtn.getAttribute('data-share-pass-img');
        openPassModal(rid);
        handleShareOrDownloadPass(rid, 'whatsapp');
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
          if (st === 'Registered') {
            reg.status = 'Registered';
            reg.attendanceMethod = '';
            reg.checkinAt = '';
          } else {
            reg.status = st;
            reg.attendanceMethod = 'Admin Desk';
            reg.checkinAt = new Date().toISOString();
          }
          reg.updatedAt = new Date().toISOString();
          saveDB();
          renderAttendanceTable();
          if (currentView === 'r-workshop') renderWorkshopReportView();
          if (currentView === 'r-followup') renderFollowupReportView();
          showToast(st === 'Registered' ? '↺ उपस्थिति रीसेट — अब P या A चुनें' : '✔ उपस्थिति अपडेट हो गई: ' + st);
        }
        return;
      }

      const jumpHelpBtn = target.closest('[data-jump-help-filter]');
      if (jumpHelpBtn) {
        adminInboxFilter = jumpHelpBtn.getAttribute('data-jump-help-filter') || 'pending';
        navigateTo('help');
        return;
      }

      const inboxFilterBtn = target.closest('[data-inbox-filter]');
      if (inboxFilterBtn) {
        adminInboxFilter = inboxFilterBtn.getAttribute('data-inbox-filter') || 'all';
        renderHelpView();
        return;
      }

      const openPartyMsgEl = target.closest('[data-open-party-msg]');
      if (openPartyMsgEl && !target.closest('[data-toggle-help]')) {
        openPartyDetailModal(openPartyMsgEl.getAttribute('data-open-party-msg'));
        return;
      }

      const togHelp = target.closest('[data-toggle-help]');
      if (togHelp) {
        const h = db.helpRequests.find(x => x.id === togHelp.getAttribute('data-toggle-help'));
        if (h) {
          h.status = h.status === 'Pending' ? 'Resolved' : 'Pending';
          saveDB();
          renderHelpView();
          renderAdminDashInbox();
        }
        return;
      }

      const togCatEn = target.closest('[data-toggle-cat-enabled]');
      if (togCatEn) {
        const c = (db.categories || []).find(x => x.id === togCatEn.getAttribute('data-toggle-cat-enabled'));
        if (c) {
          const nextState = c.enabled === false;
          askConfirm(`क्या आप कैटेगरी "${c.name}" को ${nextState ? 'ON (चालू)' : 'OFF (बंद)'} करना चाहते हैं?`, () => {
            c.enabled = nextState;
            saveDB();
            renderAdminCategoryView();
            flashScreen('edit');
            showToast(c.name + ': ' + (c.enabled ? 'ON (चालू)' : 'OFF (बंद)'));
          });
        }
        return;
      }

      const togCatDev = target.closest('[data-toggle-cat-dev]');
      if (togCatDev) {
        const c = (db.categories || []).find(x => x.id === togCatDev.getAttribute('data-toggle-cat-dev'));
        if (c) {
          const nextState = c.allowDeveloper === false;
          askConfirm(`क्या आप "${c.name}" के लिए डेवलपर आयोजक ${nextState ? 'ON' : 'OFF'} करना चाहते हैं?`, () => {
            c.allowDeveloper = nextState;
            saveDB();
            renderAdminCategoryView();
            flashScreen('edit');
            showToast('डेवलपर आयोजक: ' + (c.allowDeveloper ? 'ON' : 'OFF'));
          });
        }
        return;
      }

      const togCatDlr = target.closest('[data-toggle-cat-dealer]');
      if (togCatDlr) {
        const c = (db.categories || []).find(x => x.id === togCatDlr.getAttribute('data-toggle-cat-dealer'));
        if (c) {
          const nextState = c.allowDealer === false;
          askConfirm(`क्या आप "${c.name}" के लिए डीलर आयोजक ${nextState ? 'ON' : 'OFF'} करना चाहते हैं?`, () => {
            c.allowDealer = nextState;
            saveDB();
            renderAdminCategoryView();
            flashScreen('edit');
            showToast('डीलर आयोजक: ' + (c.allowDealer ? 'ON' : 'OFF'));
          });
        }
        return;
      }

      const editCatBtn = target.closest('[data-edit-cat]');
      if (editCatBtn) {
        const id = editCatBtn.getAttribute('data-edit-cat');
        askConfirm('क्या आप इस कैटेगरी को एडिट करना चाहते हैं?', () => {
          loadCategoryIntoForm(id);
        });
        return;
      }

      const delCatBtn = target.closest('[data-del-cat]');
      if (delCatBtn) {
        const id = delCatBtn.getAttribute('data-del-cat');
        askConfirm('⚠️ क्या आप वाकई इस कैटेगरी को डिलीट करना चाहते हैं?', () => {
          db.categories = (db.categories || []).filter(c => c.id !== id);
          saveDB();
          renderAdminCategoryView();
          flashScreen('delete');
          showToast('कैटेगरी हटाई गई।');
        });
        return;
      }

      const editWsBtn = target.closest('[data-edit-ws]');
      if (editWsBtn) {
        const id = editWsBtn.getAttribute('data-edit-ws');
        askConfirm('क्या आप इस वर्कशॉप / मास्टर क्लास को एडिट करना चाहते हैं?', () => {
          loadWorkshopIntoForm(id);
        });
        return;
      }

      const wsPriceBtn = target.closest('[data-ws-price]');
      if (wsPriceBtn) {
        selectedPricingWsId = wsPriceBtn.getAttribute('data-ws-price') || 'global';
        navigateTo('m-price');
        return;
      }

      const delWsBtn = target.closest('[data-del-ws]');
      if (delWsBtn) {
        const id = delWsBtn.getAttribute('data-del-ws');
        const regCount = getBookedCount(id);
        if (regCount > 0) {
          showToast(`⛔ इस वर्कशॉप में ${regCount} सदस्य रजिस्टर्ड हैं — सुरक्षा के लिए इसे सीधे डिलीट नहीं किया जा सकता!`, 5000);
          return;
        }
        askConfirm('⚠️ क्या आप वाकई इस वर्कशॉप / मास्टर क्लास को डिलीट करना चाहते हैं?', () => {
          db.workshops = db.workshops.filter(w => w.id !== id);
          if (db.workshopPricing) delete db.workshopPricing[id];
          saveDB();
          renderAdminWorkshopsView();
          flashScreen('delete');
          showToast('वर्कशॉप हटाई गई।');
        });
        return;
      }

      const quickEnableFormCat = target.closest('#quickEnableWsCatBtn');
      if (quickEnableFormCat) {
        const catId = $('wsCategoryId')?.value || '';
        const orgType = $('wsOrganizerType')?.value || 'Developer';
        const cat = (db.categories || []).find(c => c.id === catId);
        if (cat) {
          cat.enabled = true;
          if (orgType === 'Dealer') cat.allowDealer = true;
          else cat.allowDeveloper = true;
          saveDB();
          renderAdminWorkshopsView();
          flashScreen('edit');
          showToast(`✔ "${cat.name}" कैटेगरी व आयोजक विकल्प ON हो गया!`);
        }
        return;
      }

      const enableWsCatBtn = target.closest('[data-enable-ws-cat]');
      if (enableWsCatBtn) {
        const wsId = enableWsCatBtn.getAttribute('data-enable-ws-cat');
        const ws = getWorkshopById(wsId);
        const cat = ws ? getWorkshopCategory(ws) : null;
        if (ws && cat) {
          cat.enabled = true;
          if (ws.organizerType === 'Dealer') cat.allowDealer = true;
          else cat.allowDeveloper = true;
          lastSavedWsId = ws.id;
          saveDB();
          renderAdminWorkshopsView();
          flashScreen('edit');
          showToast(`✔ "${cat.name}" अब डैशबोर्ड व रजिस्ट्रेशन के लिए ON है!`);
        }
        return;
      }

      const editWsPriceBtn = target.closest('[data-edit-wsprice]');
      if (editWsPriceBtn) {
        selectedPricingWsId = editWsPriceBtn.getAttribute('data-edit-wsprice') || 'global';
        renderAdminPricingView();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const delWsPriceBtn = target.closest('[data-del-wsprice]');
      if (delWsPriceBtn) {
        const wsId = delWsPriceBtn.getAttribute('data-del-wsprice');
        const ws = getWorkshopById(wsId);
        const items = getItemsList();
        const curItem = getItemById(selectedPricingItemId);
        askConfirm(`⚠️ क्या आप "${curItem.name}" के लिए वर्कशॉप "${ws ? ws.city + ' (' + fmtDateIN(ws.date) + ')' : wsId}" की कस्टम प्राइसिंग डिलीट करके ग्लोबल प्राइस लागू करना चाहते हैं?`, () => {
          if (curItem.workshopPricing) delete curItem.workshopPricing[wsId];
          if (curItem.id === items[0].id && db.workshopPricing) delete db.workshopPricing[wsId];
          if (selectedPricingWsId === wsId) selectedPricingWsId = 'global';
          saveDB();
          renderAdminPricingView();
          flashScreen('delete');
          showToast('वर्कशॉप की कस्टम प्राइसिंग हटाई गई।');
        });
        return;
      }

      const editSaleBtn = target.closest('[data-edit-sale]');
      if (editSaleBtn) {
        const id = editSaleBtn.getAttribute('data-edit-sale');
        askConfirm('क्या आप इस सॉफ्टवेयर सेल एंट्री को एडिट करना चाहते हैं?', () => {
          loadSaleIntoForm(id);
        });
        return;
      }

      const delSaleBtn = target.closest('[data-del-sale]');
      if (delSaleBtn) {
        const id = delSaleBtn.getAttribute('data-del-sale');
        askConfirm('⚠️ क्या आप वाकई इस सॉफ्टवेयर सेल एंट्री को डिलीट (रद्द) करना चाहते हैं? (क्लाइंट का रजिस्ट्रेशन सुरक्षित रहेगा)', () => {
          const reg = (db.registrations || []).find(r => r.id === id);
          if (reg) {
            reg.purchased = false;
            reg.finalAmount = 0;
            reg.paidAmount = 0;
            reg.balanceAmount = 0;
            reg.payMode = '';
            reg.utrNo = '';
            reg.dealerId = '';
            reg.commissionAmount = 0;
            reg.licenseKey = '';
            reg.allowInstallment = false;
            reg.installmentSchedule = [];
            if ($('editSaleRegId')?.value === id) resetDirectSaleForm();
            else renderTxSaleView();
            saveDB();
            flashScreen('delete');
            showToast('✔ सॉफ्टवेयर सेल एंट्री हटाई गई।');
          }
        });
        return;
      }

      const editExpBtn = target.closest('[data-edit-expense]');
      if (editExpBtn) {
        const id = editExpBtn.getAttribute('data-edit-expense');
        askConfirm('क्या आप इस खर्च एंट्री को एडिट करना चाहते हैं?', () => {
          loadExpenseIntoForm(id);
        });
        return;
      }

      const delExpBtn = target.closest('[data-del-expense]');
      if (delExpBtn) {
        const id = delExpBtn.getAttribute('data-del-expense');
        askConfirm('⚠️ क्या आप वाकई इस खर्च एंट्री को डिलीट करना चाहते हैं?', () => {
          db.expenses = db.expenses.filter(ex => ex.id !== id);
          if ($('editExpenseId')?.value === id) resetExpenseForm();
          saveDB();
          renderTxExpenseView();
          flashScreen('delete');
          showToast('खर्च एंट्री हटाई गई।');
        });
        return;
      }

      const editSpBtn = target.closest('[data-edit-staffpay]');
      if (editSpBtn) {
        const id = editSpBtn.getAttribute('data-edit-staffpay');
        askConfirm('क्या आप इस स्टाफ पेमेंट एंट्री को एडिट करना चाहते हैं?', () => {
          loadStaffPayIntoForm(id);
        });
        return;
      }

      const delSpBtn = target.closest('[data-del-staffpay]');
      if (delSpBtn) {
        const id = delSpBtn.getAttribute('data-del-staffpay');
        askConfirm('⚠️ क्या आप वाकई इस स्टाफ पेमेंट एंट्री को डिलीट करना चाहते हैं?', () => {
          db.staffPayments = (db.staffPayments || []).filter(sp => sp.id !== id);
          if ($('editStaffPayId')?.value === id) resetStaffPayForm();
          saveDB();
          renderTxStaffView();
          flashScreen('delete');
          showToast('✔ स्टाफ पेमेंट एंट्री डिलीट हो गई।');
        });
        return;
      }

      const editLedBtn = target.closest('[data-edit-ledger]');
      if (editLedBtn) {
        const id = editLedBtn.getAttribute('data-edit-ledger');
        askConfirm('क्या आप इस डीलर/प्रमोटर लेनदेन एंट्री को एडिट करना चाहते हैं?', () => {
          loadLedgerIntoForm(id);
        });
        return;
      }

      const delLedBtn = target.closest('[data-del-ledger]');
      if (delLedBtn) {
        const id = delLedBtn.getAttribute('data-del-ledger');
        askConfirm('⚠️ क्या आप वाकई इस डीलर/प्रमोटर लेनदेन एंट्री को डिलीट करना चाहते हैं?', () => {
          db.ledger = (db.ledger || []).filter(l => l.id !== id);
          if ($('editMoneyTxId')?.value === id) resetMoneyTxForm();
          saveDB();
          renderTxReceivedView();
          flashScreen('delete');
          showToast('✔ लेनदेन एंट्री सफलतापूर्वक डिलीट हो गई।');
        });
        return;
      }

      const editHeadBtn = target.closest('[data-edit-exphead]');
      if (editHeadBtn) {
        const id = editHeadBtn.getAttribute('data-edit-exphead');
        askConfirm('क्या आप इस एक्सपेंस हेड को एडिट करना चाहते हैं?', () => {
          loadExpHeadIntoForm(id);
        });
        return;
      }

      const delLinkedExpBtn = target.closest('[data-del-linked-expense]');
      if (delLinkedExpBtn) {
        const [expId, headId] = (delLinkedExpBtn.getAttribute('data-del-linked-expense') || '').split(':');
        askConfirm('⚠️ क्या आप वाकई इस खर्च ट्रांजेक्शन को डिलीट करना चाहते हैं?', () => {
          db.expenses = db.expenses.filter(ex => ex.id !== expId);
          saveDB();
          renderAdminExpHeadView(headId);
          flashScreen('delete');
          showToast('ट्रांजेक्शन एंट्री हटाई गई। अब आप शेष एंट्री जांचकर एक्सपेंस हेड डिलीट कर सकते हैं।');
        });
        return;
      }

      const delHeadBtn = target.closest('[data-del-exphead]');
      if (delHeadBtn) {
        const id = delHeadBtn.getAttribute('data-del-exphead');
        const linked = db.expenses.filter(ex => ex.headId === id);
        if (linked.length > 0) {
          renderAdminExpHeadView(id);
          showToast(`⛔ इसमें ${linked.length} ट्रांजेक्शन बचे हैं! पहले उन्हें नीचे से डिलीट करें।`, 4500);
          return;
        }
        askConfirm('⚠️ क्या आप वाकई इस एक्सपेंस हेड को डिलीट करना चाहते हैं?', () => {
          db.expenseHeads = db.expenseHeads.filter(h => h.id !== id);
          saveDB();
          renderAdminExpHeadView();
          flashScreen('delete');
          showToast('एक्सपेंस हेड डिलीट हो गया।');
        });
        return;
      }

      const editDsBtn = target.closest('[data-edit-datasource]');
      if (editDsBtn) {
        const srcName = editDsBtn.getAttribute('data-edit-datasource');
        askConfirm(`क्या आप डेटा सोर्स "${srcName}" को एडिट करना चाहते हैं?`, () => {
          loadDataSourceIntoForm(srcName);
        });
        return;
      }

      const delDsBtn = target.closest('[data-del-datasource]');
      if (delDsBtn) {
        const srcName = delDsBtn.getAttribute('data-del-datasource') || '';
        const linkedCnt = (db.members || []).filter(m => m && String(m.dataSource || '').trim().toLowerCase() === srcName.toLowerCase()).length;
        if (linkedCnt > 0) {
          renderAdminDataSourceView(srcName);
          showToast(`⛔ इस डेटा सोर्स से ${linkedCnt} पार्टीज़ जुड़ी हैं! पहले उन्हें बदलें।`, 4500);
          return;
        }
        askConfirm(`⚠️ क्या आप वाकई डेटा सोर्स "${srcName}" को डिलीट करना चाहते हैं?`, () => {
          db.partySources = (db.partySources || []).filter(s => String(s || '').trim().toLowerCase() !== srcName.toLowerCase());
          db.settings = db.settings || {};
          db.settings.partySourcesPendingSync = true;
          saveDB();
          renderAdminDataSourceView();
          flashScreen('delete');
          showToast('डेटा सोर्स डिलीट हो गया।');
        });
        return;
      }

      const editDlrBtn = target.closest('[data-edit-dealer]');
      if (editDlrBtn) {
        const id = editDlrBtn.getAttribute('data-edit-dealer');
        askConfirm('क्या आप इस डीलर का विवरण एडिट करना चाहते हैं?', () => {
          loadDealerIntoForm(id);
        });
        return;
      }

      const delDlrBtn = target.closest('[data-del-dealer]');
      if (delDlrBtn) {
        const id = delDlrBtn.getAttribute('data-del-dealer');
        askConfirm('⚠️ क्या आप वाकई इस डीलर को डिलीट करना चाहते हैं?', () => {
          db.dealers = db.dealers.filter(d => d.id !== id);
          saveDB();
          renderAdminDealersView();
          flashScreen('delete');
          showToast('डीलर डिलीट हो गया।');
        });
        return;
      }

      const editDevBtn = target.closest('[data-edit-dev]');
      if (editDevBtn) {
        const id = editDevBtn.getAttribute('data-edit-dev');
        askConfirm('क्या आप इस डेवलपर का विवरण एडिट करना चाहते हैं?', () => {
          loadDeveloperIntoForm(id);
        });
        return;
      }

      const delDevBtn = target.closest('[data-del-dev]');
      if (delDevBtn) {
        const id = delDevBtn.getAttribute('data-del-dev');
        askConfirm('⚠️ क्या आप वाकई इस डेवलपर को डिलीट करना चाहते हैं?', () => {
          db.developers = (db.developers || []).filter(d => d.id !== id);
          if ($('editDevId')?.value === id) resetDeveloperForm();
          saveDB();
          renderAdminDevelopersView();
          syncWorkshopOrganizerDealerUI(false);
          flashScreen('delete');
          showToast('डेवलपर डिलीट हो गया।');
        });
        return;
      }

      const editPrtBtn = target.closest('[data-edit-partner]');
      if (editPrtBtn) {
        const id = editPrtBtn.getAttribute('data-edit-partner');
        askConfirm('क्या आप इस मैनेजर को एडिट करना चाहते हैं?', () => {
          loadPartnerIntoForm(id);
        });
        return;
      }

      const delPrtBtn = target.closest('[data-del-partner]');
      if (delPrtBtn) {
        const id = delPrtBtn.getAttribute('data-del-partner');
        askConfirm('⚠️ क्या आप वाकई इस मैनेजर को डिलीट करना चाहते हैं?', () => {
          db.partners = db.partners.filter(p => p.id !== id);
          saveDB();
          renderAdminPartnersView();
          flashScreen('delete');
          showToast('मैनेजर हटाया गया।');
        });
        return;
      }

      const editStfBtn = target.closest('[data-edit-staff]');
      if (editStfBtn) {
        const id = editStfBtn.getAttribute('data-edit-staff');
        askConfirm('क्या आप इस स्टाफ सदस्य को एडिट करना चाहते हैं?', () => {
          loadStaffIntoForm(id);
        });
        return;
      }

      const delStfBtn = target.closest('[data-del-staff]');
      if (delStfBtn) {
        const id = delStfBtn.getAttribute('data-del-staff');
        askConfirm('⚠️ क्या आप वाकई इस स्टाफ सदस्य को डिलीट करना चाहते हैं?', () => {
          db.staff = db.staff.filter(s => s.id !== id);
          saveDB();
          renderAdminStaffView();
          flashScreen('delete');
          showToast('स्टाफ सदस्य डिलीट हो गया।');
        });
        return;
      }

      const editAdmBtn = target.closest('[data-edit-admin]');
      if (editAdmBtn) {
        const id = editAdmBtn.getAttribute('data-edit-admin');
        askConfirm('क्या आप इस एडमिन यूज़र को एडिट करना चाहते हैं?', () => {
          loadAdminIntoForm(id);
        });
        return;
      }

      const delAdmBtn = target.closest('[data-del-admin]');
      if (delAdmBtn) {
        const id = delAdmBtn.getAttribute('data-del-admin');
        if (db.admins.length > 1) {
          askConfirm('⚠️ क्या आप वाकई इस एडमिन अकाउंट को डिलीट करना चाहते हैं?', () => {
            db.admins = db.admins.filter(a => a.id !== id);
            refreshLocalAdminVerifiers();
            saveDB();
            renderAdminUsersView();
            flashScreen('delete');
            showToast('एडमिन अकाउंट हटाया गया।');
          });
        }
        return;
      }

      const editMemBtn = target.closest('[data-edit-member]');
      if (editMemBtn) {
        loadMemberIntoForm(editMemBtn.getAttribute('data-edit-member'));
        return;
      }

      const delMemBtn = target.closest('[data-del-member]');
      if (delMemBtn) {
        const mid = delMemBtn.getAttribute('data-del-member');
        const m = (db.members || []).find(x => x.id === mid);
        if (!m) return;
        const mob = String(m.mobile || '').trim();
        const linkedRegs = (db.registrations || []).filter(r => mob && String(r.mobile || '').trim() === mob);
        if (linkedRegs.some(r => !!r.purchased)) {
          showToast('🚫 इस पार्टी के नाम पर सॉफ्टवेयर सेल / पेमेंट दर्ज है, इसलिए इसे डिलीट नहीं किया जा सकता!', 4500);
          return;
        }
        const msg = linkedRegs.length
          ? `⚠️ इस पार्टी "${m.name}" (${mob}) के ${linkedRegs.length} वर्कशॉप रजिस्ट्रेशन भी जुड़े हैं।\nक्या आप वाकई इस पार्टी व इसके सभी अनपेड रजिस्ट्रेशन डिलीट करना चाहते हैं?`
          : `⚠️ क्या आप वाकई पार्टी "${m.name}" (${mob}) को डिलीट करना चाहते हैं?`;
        askConfirm(msg, () => {
          db.members = (db.members || []).filter(x => x.id !== mid);
          if (mob) {
            db.registrations = (db.registrations || []).filter(r => String(r.mobile || '').trim() !== mob);
          }
          saveDB();
          renderAdminMembersView();
          flashScreen('delete');
          showToast('पार्टी मास्टर से रिकॉर्ड हटाया गया।');
        });
        return;
      }

      const memKpiBtn = target.closest('[data-mem-kpi-filter]');
      if (memKpiBtn) {
        const val = memKpiBtn.getAttribute('data-mem-kpi-filter') || 'all';
        if ($('memberFilterStatus')) $('memberFilterStatus').value = val;
        renderAdminMembersView();
        return;
      }

      const receiptBtn = target.closest('[data-download-receipt]');
      if (receiptBtn) {
        printOrOpenPaymentReceipt(receiptBtn.getAttribute('data-download-receipt'));
        return;
      }

      const approveTbBtn = target.closest('[data-approve-tb]');
      if (approveTbBtn) {
        const tbId = approveTbBtn.getAttribute('data-approve-tb');
        const tb = (db.tokenBookings || []).find(b => b.id === tbId);
        const reg = tb ? (db.registrations || []).find(r => r.id === tb.regId || r.mobile === tb.mobile) : null;
        if (!tb || !reg) return;
        askConfirm(`क्या आप ${tb.name} का ${fmtMoney(tb.tokenAmount)} (${tb.payMode} UTR: ${tb.utrNo}) पेमेंट अप्रूव करना चाहते हैं?`, () => {
          tb.status = (Number(tb.balanceAmount) || 0) === 0 ? 'Full Paid' : 'Token Paid';
          if (tb.itemId) reg.itemId = tb.itemId;
          if (tb.itemName) reg.itemName = tb.itemName;
          reg.tokenPending = false;
          reg.tokenPaid = true;
          reg.tokenAmount = (Number(reg.tokenAmount) || 0) + (Number(tb.tokenAmount) || 0);
          reg.tokenUtr = tb.utrNo || reg.tokenUtr;
          reg.bookingRate = tb.appliedRate;
          reg.purchased = true;
          reg.finalAmount = tb.appliedRate;
          reg.paidAmount = (Number(reg.paidAmount) || 0) + (Number(tb.tokenAmount) || 0);
          reg.balanceAmount = Math.max(0, (Number(tb.appliedRate) || 0) - reg.paidAmount);
          reg.allowInstallment = !!tb.allowInstallment;
          reg.installmentCount = tb.installmentCount || 2;
          reg.installmentDurationDays = tb.installmentDurationDays || 30;
          reg.installmentSchedule = tb.installmentSchedule || [];
          reg.payMode = tb.payMode || 'UPI';
          if (!reg.licenseKey) {
            reg.licenseKey = 'SD-AI-' + new Date().getFullYear() + '-' + gen4DigitPin();
          }
          db.ledger.push({
            id: nextId('LED', db.ledger),
            category: 'Booking Token',
            partyId: reg.id,
            partyName: `${tb.name} (${tb.mobile})`,
            type: 'Received',
            amount: Number(tb.tokenAmount) || 0,
            date: getTodayIsoLocal(),
            mode: tb.payMode || 'UPI',
            note: `${tb.id} अप्रूव्ड · UTR: ${tb.utrNo || '-'}`
          });
          saveDB();
          renderTxReceivedView();
          flashScreen('save');
          showToast(`✔ ${tb.id} अप्रूव हो गया और लाइसेंस की ${reg.licenseKey} जारी हो गई!`);
        });
        return;
      }

      const rejectTbBtn = target.closest('[data-reject-tb]');
      if (rejectTbBtn) {
        const tbId = rejectTbBtn.getAttribute('data-reject-tb');
        const tb = (db.tokenBookings || []).find(b => b.id === tbId);
        if (!tb) return;
        askConfirm(`क्या आप पेंडिंग बुकिंग ${tb.id} (${tb.name}) को रिजेक्ट करना चाहते हैं?`, () => {
          tb.status = 'Rejected';
          const reg = (db.registrations || []).find(r => r.id === tb.regId || r.mobile === tb.mobile);
          if (reg) reg.tokenPending = false;
          saveDB();
          renderTxReceivedView();
          flashScreen('delete');
          showToast(`बुकिंग ${tb.id} रिजेक्ट की गई।`);
        });
        return;
      }

      const csvBtn = target.closest('[data-export-csv]');
      if (csvBtn) {
        exportCsv(csvBtn.getAttribute('data-export-csv'));
        return;
      }

      const xlsxBtn = target.closest('[data-export-excel]');
      if (xlsxBtn) {
        exportExcelScope(xlsxBtn.getAttribute('data-export-excel'));
        return;
      }

      if (target.closest('[data-open-ws-offer-booknow]')) {
        const st = getWorkshopDaySpecialOfferWindowStatus();
        if (!st.active) {
          openWsOfferInactiveModal();
          return;
        }
        openBookNowModal(st.activeToday[0] ? st.activeToday[0].id : 'global');
        return;
      }

      if (target.closest('[data-open-booknow]')) {
        openBookNowModal(currentView === 'software' ? ($('swPricingWsSelect')?.value || 'global') : 'global');
        return;
      }

      const collectInstBtn = target.closest('[data-collect-inst]');
      if (collectInstBtn) {
        const [regId, idxStr] = (collectInstBtn.getAttribute('data-collect-inst') || '').split(':');
        const idx = Number(idxStr);
        const reg = (db.registrations || []).find(r => r.id === regId);
        const inst = reg && reg.installmentSchedule && reg.installmentSchedule[idx];
        if (reg && inst && !inst.paid) {
          askConfirm(`क्या आप ${reg.name} की ${inst.label} INSTALMENT (${fmtMoney(inst.amount)}) जमा करना चाहते हैं?`, () => {
            inst.paid = true;
            inst.paidDate = getTodayIsoLocal();
            inst.payMode = 'UPI';
            reg.paidAmount = (Number(reg.paidAmount) || 0) + (Number(inst.amount) || 0);
            reg.balanceAmount = Math.max(0, (Number(reg.finalAmount) || 0) - reg.paidAmount);
            db.ledger.push({
              id: nextId('LED', db.ledger),
              category: 'Client Installment',
              partyId: reg.id,
              partyName: reg.name + ' (' + reg.mobile + ')',
              type: 'Received',
              amount: Number(inst.amount) || 0,
              date: getTodayIsoLocal(),
              mode: 'UPI',
              note: `${inst.label} INSTALMENT प्राप्त`
            });
            saveDB();
            renderTxReceivedView();
            flashScreen('edit');
            showToast(`✔ ${inst.label} किस्त (${fmtMoney(inst.amount)}) जमा हो गई।`);
          });
        }
        return;
      }

      if (target.closest('[data-rep-retry-cloud]')) {
        _repAutoPullAttempted = false;
        pullFromFirestore(true, true);
        return;
      }

      if (target.closest('[data-rep-load-default]')) {
        const def = createDefaultData();
        if (Array.isArray(def.workshops) && def.workshops.length) {
          db.workshops = mergeCloudDocsById(db.workshops, def.workshops);
        }
        if (Array.isArray(def.registrations) && def.registrations.length) {
          db.registrations = mergeCloudDocsById(db.registrations, def.registrations);
        }
        syncMembersFromRegistrations(db, true);
        saveDB(db);
        renderWorkshopReportView();
        if (currentView === 'dashboard') renderDashboardView();
        flashScreen('save');
        showToast(`✔ डिफ़ॉल्ट वर्कशॉप डेटा (${(db.registrations || []).length} रजिस्ट्रेशन) लोड हो गया!`);
        return;
      }

      if (target.closest('[data-dash-cloud-pull]')) {
        pullFromFirestore(true, true);
        return;
      }

      if (target.closest('[data-print]')) {
        window.print();
        return;
      }

      const openWsRepBtn = target.closest('[data-open-ws-report]');
      if (openWsRepBtn) {
        const parts = (openWsRepBtn.getAttribute('data-open-ws-report') || '').split(':');
        openWorkshopReportFiltered(parts[0] || 'all', parts[1] || 'all', parts[2] || 'all');
        return;
      }

      const kpiWrBtn = target.closest('[data-kpi-wrtab]');
      if (kpiWrBtn) {
        wrSubTab = kpiWrBtn.getAttribute('data-kpi-wrtab') || 'all';
        workshopRepPage = 1;
        renderWorkshopReportView();
        return;
      }

      if (target.closest('#wsReportUnpurchasedBanner')) {
        wrSubTab = wrSubTab === 'present_not_bought' ? 'all' : 'present_not_bought';
        workshopRepPage = 1;
        renderWorkshopReportView();
        return;
      }

      const pagerBtn = target.closest('[data-pager-key][data-pager-page]');
      if (pagerBtn) {
        const pKey = pagerBtn.getAttribute('data-pager-key');
        const pNum = Math.max(1, Number(pagerBtn.getAttribute('data-pager-page')) || 1);
        if (pKey === 'wsrep') {
          workshopRepPage = pNum;
          renderWorkshopReportView();
        } else if (pKey === 'followup') {
          followupRepPage = pNum;
          renderFollowupReportView();
        } else if (pKey === 'custmaster') {
          customerMasterPage = pNum;
          renderAdminCustomerMasterView();
        }
        return;
      }

      const cmTabBtn = target.closest('[data-cmtab]');
      if (cmTabBtn) {
        activeCustomerMasterTab = normalizeCustomerCategory(cmTabBtn.getAttribute('data-cmtab'), false);
        customerMasterPage = 1;
        renderAdminCustomerMasterView();
        return;
      }

      const setCustCatBtn = target.closest('[data-set-cust-cat]');
      if (setCustCatBtn) {
        const rawSpec = setCustCatBtn.getAttribute('data-set-cust-cat') || '';
        const sepIdx = rawSpec.lastIndexOf(':');
        if (sepIdx > 0) {
          const mk = rawSpec.slice(0, sepIdx);
          const nextCat = rawSpec.slice(sepIdx + 1);
          setMemberCustomerCategoryByKey(mk, nextCat);
        }
        return;
      }

      const fuRegBtn = target.closest('[data-fu-toggle-regular]');
      if (fuRegBtn) {
        const mk = fuRegBtn.getAttribute('data-fu-toggle-regular') || '';
        if (mk) {
          const mem = getMembersByMobMap()[mk] || null;
          const regs = (db.registrations || []).filter(r => getMemberKeyForReg(r) === mk);
          const curCat = getMemberCustomerCategory(mem, regs);
          const nextCat = curCat === 'regular' ? 'unknown' : 'regular';
          setMemberCustomerCategoryByKey(
            mk,
            nextCat,
            nextCat === 'regular'
              ? '⭐ अंश लैब रेगुलर क्लाइंट मार्क किया गया! (कस्टमर मास्टर सिंक)'
              : 'अंश लैब रेगुलर क्लाइंट मार्क हटाया गया (अनजान कस्टमर में)।'
          );
        }
        return;
      }

      const toggleRegularByMemberKey = (mk, curVal) => {
        const nextCat = curVal ? 'unknown' : 'regular';
        setMemberCustomerCategoryByKey(
          mk,
          nextCat,
          nextCat === 'regular' ? '✔ अंश लैब रेगुलर क्लाइंट चिह्नित किया गया!' : 'अंश लैब रेगुलर क्लाइंट हटाया गया।'
        );
      };

      const memRegClientBtn = target.closest('[data-toggle-member-regular]');
      if (memRegClientBtn) {
        const mid = memRegClientBtn.getAttribute('data-toggle-member-regular');
        const mem = (db.members || []).find(m => m.id === mid);
        if (mem) {
          const mk = String(mem.mobile || '').replace(/\D/g, '').slice(-10) || ('ID:' + String(mem.id || ''));
          const cur = !!(mem.isRegularClient || (db.registrations || []).some(r => getMemberKeyForReg(r) === mk && r.isRegularClient));
          toggleRegularByMemberKey(mk, cur);
        }
        return;
      }

      const aiPurchBtn = target.closest('[data-toggle-ai-purchase]');
      if (aiPurchBtn) {
        const rid = aiPurchBtn.getAttribute('data-toggle-ai-purchase');
        const reg = (db.registrations || []).find(r => r.id === rid);
        if (reg) {
          reg.purchased = !reg.purchased;
          reg.updatedAt = new Date().toISOString();
          selectedWorkshopRepRegId = reg.id;
          saveDB();
          renderWorkshopReportView();
          if (currentView === 'm-member') renderAdminMembersView();
          if (currentView === 'r-followup') renderFollowupReportView();
          flashScreen('edit');
          showToast(reg.purchased ? '✔ AI POWER PURCHASE चिह्नित किया गया!' : 'AI POWER PURCHASE हटाया गया।');
        }
        return;
      }

      const regClientBtn = target.closest('[data-toggle-regular-client]');
      if (regClientBtn) {
        const rid = regClientBtn.getAttribute('data-toggle-regular-client');
        const reg = (db.registrations || []).find(r => r.id === rid);
        if (reg) {
          const mk = getMemberKeyForReg(reg);
          selectedWorkshopRepRegId = reg.id;
          toggleRegularByMemberKey(mk, isRegularClientRecord(reg, getMembersByMobMap()));
        }
        return;
      }

      const wsRepRow = target.closest('tr[data-wsrep-select]');
      if (wsRepRow && !target.closest('button, a, input, select')) {
        const rid = wsRepRow.getAttribute('data-wsrep-select') || '';
        if (rid) {
          selectedWorkshopRepRegId = rid;
          document.querySelectorAll('#wsReportBody tr[data-wsrep-select]').forEach(tr => {
            tr.classList.toggle('is-selected-row', tr.getAttribute('data-wsrep-select') === rid);
          });
          const selReg = (db.registrations || []).find(r => r.id === rid) || null;
          renderWorkshopReportDetailStrip(selReg, getMembersByMobMap());
        }
        return;
      }

      const swInstBtn = target.closest('[data-toggle-sw-install]');
      if (swInstBtn) {
        const rid = swInstBtn.getAttribute('data-toggle-sw-install');
        const reg = (db.registrations || []).find(r => r.id === rid);
        if (reg) {
          reg.softwareInstalled = !reg.softwareInstalled;
          saveDB();
          if (currentView === 'r-workshop') renderWorkshopReportView();
          if (currentView === 'r-followup') renderFollowupReportView();
          flashScreen('edit');
          showToast('✔ सॉफ्टवेयर इंस्टॉल स्टेटस अपडेट हो गया: ' + (reg.softwareInstalled ? 'Yes (Installed)' : 'NO'));
        }
        return;
      }

      const openRepeatBtn = target.closest('[data-open-repeat]');
      if (openRepeatBtn) {
        openRescheduleModal(openRepeatBtn.getAttribute('data-open-repeat'), 'repeat');
        return;
      }

      const openFuBtn = target.closest('[data-open-followup]');
      if (openFuBtn) {
        selectedFollowupMemberKey = openFuBtn.getAttribute('data-open-followup') || '';
        navigateTo('r-followup');
        return;
      }

      const selFuBtn = target.closest('[data-select-fu-member]');
      if (selFuBtn && (!target.closest('button, a') || selFuBtn.tagName === 'BUTTON')) {
        selectedFollowupMemberKey = selFuBtn.getAttribute('data-select-fu-member') || '';
        renderFollowupReportView();
        return;
      }

      const viewRecBtn = target.closest('[data-view-fu-recording]');
      if (viewRecBtn) {
        openFollowupRecordingModal(viewRecBtn.getAttribute('data-view-fu-recording'));
        return;
      }

      if (target.closest('[data-fu-voice-btn]')) {
        toggleFollowupSpeechMode('call');
        return;
      }

      if (target.closest('[data-fu-speak-btn]')) {
        toggleFollowupSpeechMode('speak');
        return;
      }

      if (target.closest('[data-download-fu-backup]')) {
        const payload = JSON.stringify({ exportedAt: new Date().toISOString(), followups: db.followups || [] }, null, 2);
        const blob = new Blob([payload], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `followup-logs-backup-${getTodayIsoLocal()}.json`;
        a.click();
        showToast(`✔ ${(db.followups || []).length} कॉल लॉग्स का बैकअप डाउनलोड शुरू!`);
        return;
      }

      const fuEditPartyBtn = target.closest('[data-fu-edit-party]');
      if (fuEditPartyBtn) {
        const mk = fuEditPartyBtn.getAttribute('data-fu-edit-party') || '';
        syncMembersFromRegistrations(db, true);
        const mem = getMembersByMobMap()[mk] || null;
        if (mem) {
          _partyEditReturnCtx = { view: 'r-followup', memberKey: mk };
          navigateTo('m-member');
          if (currentView === 'm-member') {
            loadMemberIntoForm(mem.id);
            showToast('✎ पार्टी एडिट फॉर्म खुल गया — सेव या बंद करने पर फॉलोअप हिस्ट्री पर वापस आएंगे!');
          }
        } else {
          showToast('⚠️ यह पार्टी अभी पार्टी मास्टर में नहीं मिली।');
        }
        return;
      }

      const fuSendWaBtn = target.closest('[data-fu-send-wa]');
      if (fuSendWaBtn) {
        sendFollowupWhatsappWithMedia(fuSendWaBtn.getAttribute('data-fu-send-wa') || '');
        return;
      }

      if (target.closest('[data-fu-copy-media]')) {
        const media = getActiveFuSelectedMedia();
        copyFuMediaImageToClipboard(media).then(ok => {
          showToast(ok ? '✔ इमेज क्लिपबोर्ड में कॉपी हो गई — WhatsApp चैट में Ctrl + V दबाएं!' : '⚠️ इस इमेज को क्लिपबोर्ड में कॉपी नहीं किया जा सका।', 4500);
        });
        return;
      }

      if (target.closest('[data-fu-share-media]')) {
        const media = getActiveFuSelectedMedia();
        const rawMsg = ($('fuWaMsgInput')?.value || '').trim();
        const finalMsg = media.fileUrl && !rawMsg.includes(media.fileUrl)
          ? (rawMsg ? rawMsg + '\n\n' : '') + media.fileUrl
          : rawMsg;
        shareFuMediaWithSystemSheet(media, finalMsg).then(res => {
          if (res === 'shared') showToast('✔ फ़ाइल व टेक्स्ट शेयर शीट से भेज दिए गए!');
          else if (res === 'unsupported') showToast('⚠️ इस ब्राउज़र में सिस्टम फाइल शेयर उपलब्ध नहीं है।', 4000);
        });
        return;
      }

      if (target.closest('[data-fu-clear-media]')) {
        _fuWaLocalFileState = null;
        _fuPrebuiltPngCache = { key: '', blob: null, promise: null };
        activeFuWaMediaTplId = '';
        if ($('fuWaLocalFileInput')) $('fuWaLocalFileInput').value = '';
        if ($('fuWaMediaTplSelect')) $('fuWaMediaTplSelect').value = '';
        if ($('fuWaSelectedMediaPreview')) {
          $('fuWaSelectedMediaPreview').innerHTML = renderFuSelectedMediaPreviewHtml({ sourceType: 'none' });
        }
        showToast('फ़ाइल अटैचमेंट हटाया गया।');
        return;
      }

      const editWaTextBtn = target.closest('[data-edit-wa-text]');
      if (editWaTextBtn) {
        loadWaTextTplIntoForm(editWaTextBtn.getAttribute('data-edit-wa-text'));
        return;
      }

      const delWaTextBtn = target.closest('[data-del-wa-text]');
      if (delWaTextBtn) {
        const id = delWaTextBtn.getAttribute('data-del-wa-text');
        askConfirm('क्या आप यह WhatsApp टेक्स्ट टेम्पलेट हटाना चाहते हैं?', () => {
          const item = (db.waTextTemplates || []).find(t => t.id === id);
          if (item) {
            if (!Array.isArray(db.waDeletedTemplates)) db.waDeletedTemplates = [];
            db.waDeletedTemplates.push(Object.assign({}, item, {
              kind: 'text',
              deleted: true,
              deletedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }));
          }
          db.waTextTemplates = (db.waTextTemplates || []).filter(t => t.id !== id);
          saveDB();
          renderAdminWaMasterView();
          flashScreen('delete');
          showToast('टेक्स्ट टेम्पलेट हटाया गया।');
        });
        return;
      }

      const editWaMediaBtn = target.closest('[data-edit-wa-media]');
      if (editWaMediaBtn) {
        loadWaMediaTplIntoForm(editWaMediaBtn.getAttribute('data-edit-wa-media'));
        return;
      }

      const delWaMediaBtn = target.closest('[data-del-wa-media]');
      if (delWaMediaBtn) {
        const id = delWaMediaBtn.getAttribute('data-del-wa-media');
        askConfirm('क्या आप यह WhatsApp फ़ाइल टेम्पलेट हटाना चाहते हैं?', () => {
          const item = (db.waMediaTemplates || []).find(m => m.id === id);
          if (item) {
            if (!Array.isArray(db.waDeletedTemplates)) db.waDeletedTemplates = [];
            db.waDeletedTemplates.push(Object.assign({}, item, {
              kind: 'media',
              deleted: true,
              deletedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }));
          }
          db.waMediaTemplates = (db.waMediaTemplates || []).filter(m => m.id !== id);
          saveDB();
          renderAdminWaMasterView();
          flashScreen('delete');
          showToast('फ़ाइल टेम्पलेट हटाया गया।');
        });
        return;
      }

      const editFuBtn = target.closest('[data-edit-followup]');
      if (editFuBtn) {
        loadFollowupLogIntoEditForm(editFuBtn.getAttribute('data-edit-followup'));
        return;
      }

      if (target.closest('[data-cancel-edit-followup]')) {
        if ($('fuEditLogId')) $('fuEditLogId').value = '';
        if ($('fuOutcomeInput')) $('fuOutcomeInput').value = '';
        if ($('fuNoteInput')) $('fuNoteInput').value = '';
        if ($('fuSubmitBtn')) $('fuSubmitBtn').textContent = '💾 सेव करें';
        $('fuEditCancelBtn')?.classList.add('hidden');
        _fuCallDurationSec = 0;
        _fuWasCallCaptured = false;
        updateFuCallStatusBanner();
        return;
      }

      const delFuBtn = target.closest('[data-del-followup]');
      if (delFuBtn) {
        const fid = delFuBtn.getAttribute('data-del-followup');
        askConfirm('क्या आप यह फॉलोअप लॉग हटाना चाहते हैं?', () => {
          db.followups = (db.followups || []).filter(f => f.id !== fid);
          deleteCallAudioRecord(fid);
          saveDB();
          renderFollowupReportView();
          flashScreen('delete');
          showToast('फ़ॉलोअप रिकॉर्ड हटाया गया।');
        });
        return;
      }
    });

    // Duplicate Mobile Popup Actions
    $('dupForgotBtn')?.addEventListener('click', () => {
      const mob = ($('dupMobileNumText')?.textContent || $('regMobile')?.value || '').replace(/\D/g, '');
      const resBox = $('dupForgotResultBox');
      if (!resBox) return;
      const reg = findRegByMobile(mob);
      const email = reg && reg.email ? String(reg.email).trim() : '';

      logSupportOrForgotMessage({
        name: (reg && reg.name) || 'रजिस्टर्ड सदस्य',
        mobile: mob,
        city: (reg && (reg.clientCity || reg.city)) || '-',
        email,
        userId: (reg && reg.userId) || mob,
        type: 'पासवर्ड सहायता (Forgot PIN)',
        channel: 'Duplicate Check Popup',
        message: email
          ? `रजिस्टर्ड ईमेल (${maskEmail(email)}) पर फॉरगेट पासवर्ड अनुरोध`
          : `मोबाइल ${mob} रजिस्टर्ड है लेकिन ईमेल दर्ज नहीं — पासवर्ड सहायता अनुरोध`
      });

      resBox.classList.remove('hidden');
      if (email) {
        resBox.className = 'bn-alert-attended mt-12';
        resBox.innerHTML =
          `⏳ <strong>आपके रजिस्टर्ड ईमेल आईडी (${esc(maskEmail(email))}) पर पासवर्ड भेजा जा रहा है...</strong>`;
        sendAppsScriptEmail({
          type: 'forgot',
          email,
          name: reg.name,
          userId: reg.userId || reg.mobile,
          pin: reg.pin,
          companyName: db.settings.companySupportName
        }).then(mailRes => {
          if (mailRes && mailRes.sent) {
            resBox.className = 'bn-alert-attended mt-12';
            resBox.innerHTML =
              `📧 <strong>आपके रजिस्टर्ड ईमेल आईडी (${esc(maskEmail(email))}) में आपका पासवर्ड भेज दिया गया है।</strong><br>` +
              `<span class="muted-note" style="color:#166534;">कृपया अपना ईमेल इनबॉक्स / स्पैम फ़ोल्डर जांचें या पासवर्ड मिलने पर लॉगिन करें।</span>`;
          } else {
            resBox.className = 'bn-alert-absent mt-12';
            resBox.innerHTML =
              `⚠️ <strong>ईमेल तुरंत नहीं जा सका (${esc((mailRes && mailRes.reason) || 'त्रुटि')})</strong> — आपका पासवर्ड अनुरोध एडमिन डैशबोर्ड पर दर्ज हो गया है, कृपया नीचे WhatsApp से संपर्क करें।`;
          }
        });
      } else {
        const supportName = (db.settings && db.settings.companySupportName) || 'ANSH COLOR LAB, Bilaspur - SD ALBUM';
        const waNo = (db.settings && db.settings.whatsappNumber) || '919111999801';
        const waTextLines = [
          'नमस्ते, मैं अपना AI POWER ALBUM पोर्टल पासवर्ड / पिन भूल गया हूँ, कृपया सहायता करें।',
          'नाम: ' + ((reg && reg.name) || '-'),
          'मोबाइल नंबर: ' + mob,
          'शहर / पता: ' + ((reg && (reg.clientCity || reg.city)) || '-'),
          'समस्या: ईमेल आईडी डेटाबेस में दर्ज नहीं है, कृपया ईमेल जोड़कर पासवर्ड बताएं।'
        ];
        const waMsg = encodeURIComponent(waTextLines.join('\n'));
        resBox.className = 'bn-alert-absent mt-12';
        resBox.innerHTML =
          `<div class="bn-alert-title">⚠️ आपका ईमेल आईडी हमारे डेटाबेस में दर्ज नहीं है।</div>` +
          `<div class="bn-alert-msg">कृपया अधिकृत व्यक्ति (Authorized Person) / कंपनी सपोर्ट से संपर्क करें और अपना ईमेल आईडी दर्ज कराएं।</div>` +
          `<div class="muted-note" style="margin-top:6px;color:#7f1d1d;">संपर्क: <strong>${esc(supportName)}</strong> (${esc(waNo)})</div>` +
          `<div class="mt-8">` +
          `<a class="btn btn-success btn-sm" target="_blank" rel="noopener" href="https://wa.me/${esc(waNo)}?text=${waMsg}">💬 कंपनी / अधिकृत व्यक्ति से WhatsApp संपर्क करें</a>` +
          `</div>`;
      }
    });

    // Party Detail Modal Actions (from Admin Dashboard Inbox)
    $('pdSaveEmailBtn')?.addEventListener('click', () => {
      const h = (db.helpRequests || []).find(x => x.id === activePartyHelpId);
      const newEmail = ($('pdEditEmailInput')?.value || '').trim();
      if (!newEmail) {
        showToast('कृपया वैध ईमेल आईडी लिखें।');
        return;
      }
      const party = h ? (findPartyByLookup(h.mobile) || findPartyByLookup(h.userId)) : null;
      if (!party || !party.raw) {
        showToast('डेटाबेस में संबंधित पार्टी रिकॉर्ड नहीं मिला।');
        return;
      }
      askConfirm(`क्या आप ${party.name} के डेटाबेस में ईमेल "${newEmail}" सेव करना चाहते हैं?`, () => {
        party.raw.email = newEmail;
        if (h) h.email = newEmail;
        saveDB();
        openPartyDetailModal(activePartyHelpId);
        renderAdminDashInbox();
        flashScreen('edit');
        showToast('✔ ईमेल आईडी डेटाबेस में सेव हो गई।');
      });
    });

    $('pdSendWhatsappBtn')?.addEventListener('click', () => {
      const h = (db.helpRequests || []).find(x => x.id === activePartyHelpId);
      if (!h) return;
      const party = findPartyByLookup(h.mobile) || findPartyByLookup(h.userId);
      let digits = String((party && party.mobile) || h.mobile || '').replace(/\D/g, '');
      if (!digits) {
        showToast('पार्टी का वैध मोबाइल नंबर उपलब्ध नहीं है।');
        return;
      }
      if (digits.length === 10) digits = '91' + digits;
      const msg = ($('pdReplyMessage')?.value || '').trim();
      if (msg) h.adminReply = msg;
      appendFollowupFromHelp(h, 'WhatsApp सहायता');
      saveDB();
      window.open('https://wa.me/' + digits + '?text=' + encodeURIComponent(msg), '_blank');
    });

    $('pdSendEmailBtn')?.addEventListener('click', () => {
      const h = (db.helpRequests || []).find(x => x.id === activePartyHelpId);
      if (!h) return;
      const party = findPartyByLookup(h.mobile) || findPartyByLookup(h.userId);
      const toEmail = ($('pdEditEmailInput')?.value || (party && party.email) || h.email || '').trim();
      if (!toEmail) {
        showToast('पार्टी का ईमेल आईडी दर्ज नहीं है। ऊपर बॉक्स में ईमेल डालकर सेव करें।');
        $('pdEditEmailInput')?.focus();
        return;
      }
      const replyMsg = ($('pdReplyMessage')?.value || '').trim();
      const isHttp = /^https?:$/i.test(window.location.protocol);
      const hasCustomScript = !!(db.settings && db.settings.emailScriptUrl);
      if (isHttp || hasCustomScript) {
        sendAppsScriptEmail({
          type: 'forgot',
          email: toEmail,
          name: (party && party.name) || h.name || 'सदस्य',
          userId: (party && party.userId) || h.userId || '',
          pin: (party && party.pin) || '',
          companyName: db.settings?.companySupportName,
          customMessage: replyMsg
        }).then(mailRes => {
          if (mailRes && mailRes.sent) {
            showToast('✔ Brevo से ईमेल सफलतापूर्वक भेजा गया (' + toEmail + ')।');
          } else {
            showToast('⚠️ ईमेल नहीं जा सका: ' + ((mailRes && mailRes.reason) || 'त्रुटि'), 4500);
          }
        });
      } else {
        window.open(
          `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent('AI POWER ALBUM Portal सहायता / लॉगिन विवरण')}&body=${encodeURIComponent(replyMsg)}`,
          '_blank'
        );
      }
      if (replyMsg) h.adminReply = replyMsg;
      h.status = 'Resolved';
      appendFollowupFromHelp(h, 'ईमेल सहायता');
      saveDB();
      renderAdminDashInbox();
      openPartyDetailModal(activePartyHelpId);
      flashScreen('edit');
      showToast('ईमेल भेजने की प्रक्रिया शुरू की गई (' + toEmail + ')।');
    });

    $('pdToggleStatusBtn')?.addEventListener('click', () => {
      const h = (db.helpRequests || []).find(x => x.id === activePartyHelpId);
      if (!h) return;
      h.status = h.status === 'Pending' ? 'Resolved' : 'Pending';
      const replyMsg = ($('pdReplyMessage')?.value || '').trim();
      if (replyMsg && h.status === 'Resolved') h.adminReply = replyMsg;
      if (h.status === 'Resolved') appendFollowupFromHelp(h, 'हेल्प सॉल्व');
      saveDB();
      renderAdminDashInbox();
      renderHelpView();
      openPartyDetailModal(activePartyHelpId);
      flashScreen('edit');
      showToast('✔ संदेश स्थिति बदली गई: ' + h.status);
    });

    $('pdDeleteMsgBtn')?.addEventListener('click', () => {
      const id = activePartyHelpId;
      if (!id) return;
      askConfirm('⚠️ क्या आप वाकई इस संदेश को डिलीट करना चाहते हैं?', () => {
        db.helpRequests = (db.helpRequests || []).filter(x => x.id !== id);
        activePartyHelpId = null;
        saveDB();
        $('partyDetailModal')?.classList.add('hidden');
        renderAdminDashInbox();
        renderHelpView();
        flashScreen('delete');
        showToast('संदेश डिलीट किया गया।');
      });
    });

    $('dupChangeMobileBtn')?.addEventListener('click', () => {
      $('dupMobilePopupModal')?.classList.add('hidden');
      _lastDupPopupMobile = '';
      if ($('regMobile')) {
        $('regMobile').value = '';
        validateMobileLive();
        $('regMobile').focus();
      }
    });

    $('dupPickOtherWsBtn')?.addEventListener('click', () => {
      $('dupMobilePopupModal')?.classList.add('hidden');
      $('regWorkshopCity')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('regWorkshopCity')?.focus();
    });

    $('dupGoLoginBtn')?.addEventListener('click', () => {
      $('dupMobilePopupModal')?.classList.add('hidden');
      navigateTo('login');
    });

    // Book Now Modal Interactive Events
    $('bnGateCheckBtn')?.addEventListener('click', checkRegistrationGateAndProceed);
    $('bnGateMobile')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        checkRegistrationGateAndProceed();
      }
    });
    $('bnGateNewRegBtn')?.addEventListener('click', () => {
      const mob = String($('bnGateMobile')?.value || '').replace(/\D/g, '');
      redirectToOnlineRegistrationWithMsg(mob);
    });
    $('bnBackToGateBtn')?.addEventListener('click', () => {
      clearTimeout(_bnRedirectTimer);
      $('bnRegRequiredBox')?.classList.add('hidden');
      $('bookNowForm')?.classList.add('hidden');
      $('bnRegGatePanel')?.classList.remove('hidden');
      $('bnGateMobile')?.focus();
    });
    $('bnGoRegisterBtn')?.addEventListener('click', () => {
      const mob = String($('bnGateMobile')?.value || $('bnLookupMobile')?.value || $('bnClientMobile')?.value || '').replace(/\D/g, '');
      redirectToOnlineRegistrationWithMsg(mob);
    });
    $('bnAdminRegSelect')?.addEventListener('change', () => {
      const mob = $('bnAdminRegSelect')?.value || '';
      if (mob && findRegByMobile(mob)) {
        $('bnRegGatePanel')?.classList.add('hidden');
        $('bookNowForm')?.classList.remove('hidden');
        if ($('bnGateMobile')) $('bnGateMobile').value = mob;
        if ($('bnLookupMobile')) $('bnLookupMobile').value = mob;
        evaluateBookNowAttendance();
      }
    });
    $('bnItemId')?.addEventListener('change', syncBookNowPriceAndUpi);
    ['bnAllowInst', 'bnInstCount', 'bnInstDuration'].forEach(id => {
      $(id)?.addEventListener('input', syncBookNowPriceAndUpi);
      $(id)?.addEventListener('change', syncBookNowPriceAndUpi);
    });
    $('bnCheckAttendanceBtn')?.addEventListener('click', evaluateBookNowAttendance);
    $('bnLookupMobile')?.addEventListener('input', () => {
      const val = String($('bnLookupMobile').value || '').replace(/\D/g, '').trim();
      if (val.length === 10 && !_cloudFullPublicColsLoaded && !_queriedMobilesCache[val]) {
        syncCloudRecordsForMobile(val).then(ok => {
          if (ok) evaluateBookNowAttendance();
        });
      }
      if (val.length === 10 || val.length === 0) evaluateBookNowAttendance();
    });
    $('bnGoAttendanceBtn')?.addEventListener('click', () => {
      const mob = String($('bnLookupMobile')?.value || $('bnClientMobile')?.value || '').trim();
      $('bookNowModal')?.classList.add('hidden');
      navigateTo('attendance');
      if ($('geoCheckinMobile') && mob) $('geoCheckinMobile').value = mob;
      $('geoCheckinMobile')?.focus();
    });
    document.querySelectorAll('input[name="bnBonusChoice"]').forEach(r => {
      r.addEventListener('change', syncBookNowPriceAndUpi);
    });
    $('bnTokenAmount')?.addEventListener('input', syncBookNowPriceAndUpi);
    $('bnPayMode')?.addEventListener('change', syncBookNowPriceAndUpi);
    document.querySelectorAll('[data-bn-amt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if ($('bnTokenAmount')) $('bnTokenAmount').value = btn.getAttribute('data-bn-amt') || '1000';
        syncBookNowPriceAndUpi();
      });
    });
    $('bnFullAmtBtn')?.addEventListener('click', () => {
      const calc = _bnContext.calc || getPricingCalc();
      const payableTotal = Math.round(_bnContext.offerWindowOk ? calc.finalPrice : calc.afterDisc);
      if ($('bnTokenAmount')) $('bnTokenAmount').value = payableTotal;
      syncBookNowPriceAndUpi();
    });
    $('bnCopyUpiBtn')?.addEventListener('click', () => {
      const upiId = (db.settings && db.settings.upiId) || '9111999801@ybl';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(upiId).then(() => showToast('✔ UPI ID कॉपी हो गई: ' + upiId)).catch(() => showToast('UPI ID: ' + upiId));
      } else {
        showToast('UPI ID: ' + upiId);
      }
    });
    $('bookNowForm')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!_bnContext.registered || !_bnContext.reg) {
        showToast('⚠️ बुकिंग करने के लिए पहले ऑनलाइन रजिस्ट्रेशन होना आवश्यक है!');
        $('bnRegRequiredBox')?.classList.remove('hidden');
        return;
      }
      if (_bnContext.alreadyBlocked) {
        showToast('⚠️ आपकी बुकिंग पहले से दर्ज है — कृपया मेरा पोर्टल देखें।');
        return;
      }
      const reg = _bnContext.reg;
      const name = reg.name || ($('bnClientName')?.value || '').trim();
      const mobile = reg.mobile || ($('bnClientMobile')?.value || '').trim();
      const city = reg.clientCity || reg.city || ($('bnClientCity')?.value || '').trim();
      const payMode = $('bnPayMode')?.value || 'UPI';
      const allowInst = !!$('bnAllowInst')?.checked;
      const instCnt = Number($('bnInstCount')?.value) || 2;
      const instDur = Number($('bnInstDuration')?.value) || 30;
      const utrNo = ($('bnUtrNo')?.value || '').trim();

      const chosenItem = getItemById($('bnItemId')?.value || _bnContext.itemId);
      const calc = _bnContext.calc || getPricingCalc(getPricingSourceForWs(reg.workshopId, chosenItem.id));
      const totalRate = Math.round(_bnContext.offerWindowOk ? calc.finalPrice : calc.afterDisc);
      const rawTok = allowInst ? Math.round(Number($('bnTokenAmount')?.value) || 0) : totalRate;

      if (rawTok <= 0) {
        showToast('कृपया मान्य टोकन मनी / भुगतान राशि भरें।');
        return;
      }
      if ((payMode === 'UPI' || payMode === 'RTGS') && !utrNo) {
        showToast(`कृपया ${payMode} पेमेंट का UTR / Transaction रेफरेंस नंबर दर्ज करें।`);
        $('bnUtrNo')?.focus();
        return;
      }

      const schedInfo = computeInstallmentSchedule(totalRate, rawTok, allowInst, instCnt, instDur, getTodayIsoLocal());
      const isInstantStaffApprove = !!(session && (isAdminOrSuper(session.role) || session.role === 'Dealer'));

      askConfirm(
        `क्या आप ${name} (${mobile}) की ${fmtMoney(schedInfo.upfront)} (${payMode}) बुकिंग कन्फर्म करना चाहते हैं? (कुल दर: ${fmtMoney(totalRate)}, शेष बकाया: ${fmtMoney(schedInfo.balance)}${schedInfo.schedule.length ? ', किस्तें: ' + schedInfo.schedule.length : ''})`,
        () => {
          const tbId = nextId('TB', db.tokenBookings || []);
          const rec = {
            id: tbId,
            date: getTodayIsoLocal(),
            name,
            mobile,
            city,
            regId: reg.id,
            workshopId: reg.workshopId,
            itemId: chosenItem.id,
            itemName: chosenItem.name,
            attendanceVerified: !!_bnContext.offerWindowOk,
            appliedRate: totalRate,
            tokenAmount: schedInfo.upfront,
            balanceAmount: schedInfo.balance,
            allowInstallment: schedInfo.allowInst,
            installmentCount: schedInfo.count,
            installmentDurationDays: schedInfo.durationDays,
            installmentSchedule: schedInfo.schedule,
            payMode,
            utrNo: utrNo || '-',
            status: isInstantStaffApprove ? (schedInfo.balance === 0 ? 'Full Paid' : 'Token Paid') : 'Pending Approval',
            createdAt: new Date().toISOString()
          };
          if (!Array.isArray(db.tokenBookings)) db.tokenBookings = [];
          db.tokenBookings.push(rec);

          if (isInstantStaffApprove) {
            reg.itemId = chosenItem.id;
            reg.itemName = chosenItem.name;
            reg.tokenPending = false;
            reg.tokenPaid = true;
            reg.tokenAmount = (Number(reg.tokenAmount) || 0) + schedInfo.upfront;
            reg.tokenUtr = utrNo || reg.tokenUtr;
            reg.bookingRate = totalRate;
            reg.purchased = true;
            reg.finalAmount = totalRate;
            reg.paidAmount = (Number(reg.paidAmount) || 0) + schedInfo.upfront;
            reg.balanceAmount = Math.max(0, totalRate - reg.paidAmount);
            reg.allowInstallment = schedInfo.allowInst;
            reg.installmentCount = schedInfo.count;
            reg.installmentDurationDays = schedInfo.durationDays;
            reg.installmentSchedule = schedInfo.schedule;
            reg.payMode = payMode;
            if (!reg.licenseKey) {
              reg.licenseKey = 'SD-AI-' + new Date().getFullYear() + '-' + gen4DigitPin();
            }
            db.ledger.push({
              id: nextId('LED', db.ledger),
              category: 'Booking Token',
              partyId: reg.id,
              partyName: `${name} (${mobile})`,
              type: 'Received',
              amount: schedInfo.upfront,
              date: getTodayIsoLocal(),
              mode: payMode,
              note: `${tbId} टोकन / 1st इंस्टॉलमेंट${utrNo ? ' · UTR: ' + utrNo : ''}`
            });
          } else {
            reg.tokenPending = true;
            reg.tokenUtr = utrNo || reg.tokenUtr;
            reg.tokenAmount = schedInfo.upfront;
          }

          saveDB();
          flashScreen('edit');
          renderCurrentView();

          $('bookNowForm')?.classList.add('hidden');
          const rcpt = $('bnReceiptPanel');
          if (rcpt) {
            const schedRows = schedInfo.schedule
              .map(it => `<li>${esc(it.label)} INSTALMENT (${it.daysOffset} DAYS · ${esc(fmtDateIN(it.dueDate))}): <strong>${fmtMoney(it.amount)}</strong></li>`)
              .join('');
            rcpt.classList.remove('hidden');
            rcpt.innerHTML = `
                <h4 style="margin:0 0 8px;color:${isInstantStaffApprove ? '#166534' : '#b45309'};">
                  ${isInstantStaffApprove ? `✅ बुकिंग व टोकन मनी रसीद (${esc(tbId)})` : `⏳ बुकिंग वेरिफिकेशन हेतु दर्ज (${esc(tbId)})`}
                </h4>
                <div style="font-size:13.5px;line-height:1.6;">
                  <strong>ग्राहक:</strong> ${esc(name)} (${esc(mobile)}) — ${esc(city)}<br>
                  ${isInstantStaffApprove
                ? `<strong>लाइसेंस की:</strong> <code>${esc(reg.licenseKey)}</code><br>`
                : `<span class="badge badge-amber">एडमिन द्वारा UTR जांच (पेमेंट अप्रूवल) के बाद लाइसेंस की जारी होगी</span><br>`}
                  <strong>ऑफर स्थिति:</strong> ${_bnContext.offerWindowOk ? '✔ वर्कशॉप दिन (रात 12 बजे से पहले) स्पेशल ऑफर लागू' : 'सामान्य 30% लॉन्चिंग ऑफर रेट लागू'}<br>
                  <strong>कुल सॉफ्टवेयर रेट:</strong> ${fmtMoney(totalRate)}<br>
                  <strong>1st INSTALMENT / प्राप्त टोकन (${esc(payMode)}):</strong> <strong style="color:#15803d;">${fmtMoney(schedInfo.upfront)}</strong><br>
                  ${utrNo ? `<strong>UTR / Transaction No:</strong> <code>${esc(utrNo)}</code><br>` : ''}
                  <strong>शेष बकाया राशि:</strong> <strong>${fmtMoney(schedInfo.balance)}</strong>
                  ${schedRows ? `<ul style="margin:6px 0 0 18px;color:#b91c1c;font-weight:700;">${schedRows}</ul>` : ''}
                  <div class="muted-note" style="margin-top:8px;color:#991b1b;font-weight:700;">IMPORTANT NOTICE: तय समय में भुगतान नहीं होने पर सॉफ्टवेयर स्वतः बंद हो जाएगा, भुगतान होने पर पुनः चालू हो जाएगा।</div>
                </div>
                <div class="table-actions mt-12">
                  <button type="button" class="btn btn-outline-dark btn-sm" onclick="window.print()">🖨️ रसीद प्रिंट करें</button>
                  <button type="button" class="btn btn-primary btn-sm" data-close-modal="bookNowModal">✔ ठीक है / बंद करें</button>
                </div>
              `;
          }
          showToast(isInstantStaffApprove ? `✔ ${tbId}: ₹${schedInfo.upfront} बुकिंग सफलतापूर्वक दर्ज हो गई।` : `⏳ ${tbId}: पेमेंट वेरिफिकेशन अनुरोध दर्ज हो गया!`);
        }
      );
    });

    window.addEventListener('storage', e => {
      if (e.key === STORAGE_KEY || e.key === SESSION_KEY) {
        db = loadDB();
        session = loadSession();
        applyThemeAndPermissions();
        renderCurrentView();
      }
    });

    $('wsOfferInactiveWorkshopsBtn')?.addEventListener('click', () => {
      $('wsOfferInactiveModal')?.classList.add('hidden');
      navigateTo('workshops');
    });

    window.addEventListener('hashchange', () => {
      const h = (window.location.hash || '').replace(/^#/, '');
      if (h && h !== currentView) navigateTo(h, true);
    });
  }

  function init() {
    try {
      bindEvents();
    } catch (e) {
      console.error('bindEvents error:', e);
    }
    try {
      applyThemeAndPermissions();
      startCarouselTimer();
      const initialHash = (window.location.hash || '').replace(/^#/, '');
      const fallbackHome = getHomeViewForCurrentSession();
      navigateTo(initialHash || fallbackHome, true);
    } catch (e) {
      console.error('init render error:', e);
    }
    document.body.setAttribute('data-js-ready', '1');
    initFirebaseCloudSync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();