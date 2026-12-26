/**
 * ملف الإعدادات الرئيسي — كل بيانات الموقع في مكان واحد.
 * عدّل القيم هنا ثم شغّل:  node build.js
 * القيم بين أقواس مربعة [ ... ] مؤقتة ولا تظهر في بيانات Schema حتى تُستبدل.
 */
const PH = { ar: '[يُحدَّث لاحقاً]', en: '[To be updated]' };

module.exports = {
  PH,

  // رابط الموقع النهائي (بدون / في النهاية). غيّره عند ربط نطاق خاص.
  siteUrl: 'https://law-firm.example',
  // روابط قديمة تُحوَّل إلى siteUrl (إن وجدت)
  oldHosts: [],

  // تأثيرات الحركة عند التمرير: false = الموقع الحالي بدون تأثيرات، true = تفعيلها في الموقع الرسمي
  effects: true,
  // النصوص الذهبية: false = الشكل الحالي، true = كل النصوص بالذهبي
  goldText: true,

  // رمز التحقق من Google Search Console (وسم meta)
  googleVerification: [],

  firm: {
    name: { ar: 'مكتب المثال للمحاماة', en: 'Demo Law Firm' },
    // أسماء وتهجئات بديلة يبحث بها الناس (تُستخدم في بيانات Google فقط ولا تظهر في الصفحات)
    alternateNames: [],
    shortName: { ar: 'مكتب المثال للمحاماة', en: 'Demo Law Firm' },
    foundedYear: '2005',              // سنة التأسيس (سنوات الخبرة تُحسب تلقائياً منها)
    languages: { ar: 'العربية والإنجليزية', en: 'Arabic and English' }, // لغات العمل
    // نبذة عن المكتب (فقرات) — تظهر في صفحة "من نحن"
    about: {
      ar: [
        'على مدى {years} عاماً منذ عام {founded}، يقدّم مكتب المثال للمحاماة الاستشارات القانونية والتمثيل أمام المحاكم للأفراد والشركات، من ثلاثة فروع في صحار ومسقط والبريمي.',
        'هذا مكتب خيالي لعرض الموقع فقط، ونتعامل فيه مع الزوار باللغتين {languages}.',
      ],
      en: [
        'For {years} years since {founded}, Demo Law Firm has provided legal advice and court representation to individuals and companies, from three branches in Sohar, Muscat and Al Buraimi.',
        'This is a fictional firm, made only to show the website. It works in {languages}.',
      ],
    },
    country: { ar: 'سلطنة عُمان', en: 'Sultanate of Oman' },
  },

  // أرقام الهاتف كما تُعرض حرفياً في كل الصفحات
  phones: {
    main: '+968 00000000',
    secondary: '+968 00000000',
  },
  // البريد الذي تصله طلبات حجز الاستشارة مباشرة (عبر خدمة FormSubmit)
  bookingEmail: 'contact@example.com',

  emails: {
    main: 'contact@example.com',
    secondary: 'contact@example.com',
  },
  whatsapp: {
    number: '96800000000',            // الرقم الرئيسي بدون + أو مسافات
    message: {
      ar: 'السلام عليكم، أرغب في الاستفسار عن استشارة قانونية.',
      en: 'Hello, I would like to enquire about a legal consultation.',
    },
  },

  // ساعات العمل (تُستخدم لكل الفروع إن لم يُحدَّد للفرع ساعات خاصة)
  hours: {
    lines: {
      ar: ['من الأحد إلى الخميس', 'الفترة الصباحية: من 8 صباحاً إلى 1 ظهراً', 'الفترة المسائية: من 4 إلى 8 مساءً'],
      en: ['Sunday to Thursday', 'Morning: 8:00 am to 1:00 pm', 'Evening: 4:00 pm to 8:00 pm'],
    },
    text: {
      ar: 'من الأحد إلى الخميس، من 8 صباحاً إلى 1 ظهراً، ومن 4 إلى 8 مساءً',
      en: 'Sunday to Thursday, 8:00 am to 1:00 pm and 4:00 pm to 8:00 pm',
    },
    // لبيانات Schema
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    periods: [['08:00', '13:00'], ['16:00', '20:00']],
  },

  // الفروع — الترتيب هنا هو ترتيب العرض
  branches: [
    {
      slug: 'sohar',
      main: true,
      city: { ar: 'صحار', en: 'Sohar' },
      area: { ar: 'وسط المدينة', en: 'City centre' },
      wilayat: { ar: 'ولاية صحار', en: 'Wilayat of Sohar' },
      locality: { ar: 'صحار', en: 'Sohar' },
      governorate: { ar: 'محافظة شمال الباطنة', en: 'North Al Batinah Governorate' },
      street: { ar: 'الشارع الرئيسي، مبنى تجريبي', en: 'Main Street, Demo Building' },
      directions: PH,
      phones: ['+968 00000000', '+968 00000000', '+968 00000000'],
      email: 'contact@example.com',
      mapsUrl: 'https://www.google.com/maps',
      geo: [24.34, 56.71],
    },
    {
      slug: 'muscat',
      main: false,
      city: { ar: 'مسقط', en: 'Muscat' },
      area: { ar: 'وسط المدينة', en: 'City centre' },
      wilayat: { ar: 'ولاية السيب', en: 'Wilayat of As Seeb' },
      locality: { ar: 'السيب', en: 'As Seeb' },
      governorate: { ar: 'محافظة مسقط', en: 'Muscat Governorate' },
      street: { ar: 'الشارع الرئيسي، مبنى تجريبي', en: 'Main Street, Demo Building' },
      directions: PH,
      phones: ['+968 00000000', '+968 00000000'],
      email: 'contact@example.com',
      mapsUrl: 'https://www.google.com/maps',
      geo: [23.59, 58.41],
    },
    {
      slug: 'buraimi',
      main: false,
      city: { ar: 'البريمي', en: 'Al Buraimi' },
      area: { ar: 'وسط المدينة', en: 'City centre' },
      wilayat: { ar: 'ولاية البريمي', en: 'Wilayat of Al Buraimi' },
      locality: { ar: 'البريمي', en: 'Al Buraimi' },
      governorate: { ar: 'محافظة البريمي', en: 'Al Buraimi Governorate' },
      street: { ar: 'الشارع الرئيسي، مبنى تجريبي', en: 'Main Street, Demo Building' },
      directions: PH,
      phones: ['+968 00000000', '+968 00000000'],
      email: 'contact@example.com',
      mapsUrl: 'https://www.google.com/maps',
      geo: [24.25, 55.79],
    },
  ],

  // مجالات الممارسة
  practiceAreas: [
    { slug: 'commercial', icon: 'commercial', name: { ar: 'القضايا التجارية', en: 'Commercial Disputes' } },
    { slug: 'labor', icon: 'labor', name: { ar: 'القضايا العمالية', en: 'Employment & Labour' } },
    { slug: 'family', icon: 'family', name: { ar: 'الأسرة والأحوال الشخصية', en: 'Family & Personal Status' } },
    { slug: 'rental', icon: 'realEstate', name: { ar: 'قضايا الإيجارات', en: 'Rental Disputes' } },
    { slug: 'criminal', icon: 'criminal', name: { ar: 'القضايا الجزائية', en: 'Criminal Matters' } },
    { slug: 'arbitration', icon: 'arbitration', name: { ar: 'التحكيم', en: 'Arbitration' } },
    { slug: 'contracts', icon: 'contracts', name: { ar: 'صياغة العقود', en: 'Contract Drafting' } },
  ],

  // فريق العمل — بالترتيب المعتمد من المكتب
  // since: سنة بدء الممارسة القانونية، omanSince: سنة بدء العمل في عُمان (إن اختلفت)
  team: [
    {
      name: { ar: 'المحامي الأول', en: 'Lawyer One' },
      role: { ar: 'محامٍ', en: 'Advocate' },
      qualifications: { ar: ['بكالوريوس في القانون'], en: ['Bachelor of Law'] },
      since: 2005,
      languages: false,
      featured: true,
    },
    {
      name: { ar: 'المحامي الثاني', en: 'Lawyer Two' },
      role: { ar: 'محامٍ ومستشار قانوني', en: 'Advocate & Legal Consultant' },
      qualifications: { ar: ['بكالوريوس في القانون'], en: ['Bachelor of Law'] },
      since: 2012,
      languages: true,
    },
    {
      name: { ar: 'المستشار الأول', en: 'Consultant One' },
      role: { ar: 'مستشار قانوني', en: 'Legal Consultant' },
      qualifications: { ar: ['بكالوريوس في القانون'], en: ['Bachelor of Law'] },
      since: 2016,
      languages: true,
    },
    {
      name: { ar: 'المستشار الثاني', en: 'Consultant Two' },
      role: { ar: 'مستشار قانوني', en: 'Legal Consultant' },
      qualifications: { ar: ['بكالوريوس في القانون'], en: ['Bachelor of Law'] },
      since: 2020,
      languages: false,
    },
  ],

  // روابط التواصل الاجتماعي (اختيارية) — تُضاف إلى sameAs في Schema
  social: [],
};
