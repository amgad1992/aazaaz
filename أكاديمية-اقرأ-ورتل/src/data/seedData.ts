import { AcademySettings, AcademyState, Course } from '../types/academy';

export const CANONICAL_COURSES: Course[] = [
  {
    id: 'course-noor',
    slug: 'noor-al-bayan',
    title: 'نور البيان',
    subtitle: 'تأسيس القراءة القرآنية الصحيحة من الحروف حتى التلاوة المنضبطة',
    category: 'تأسيس',
    level: 'المبتدئون والناشئة',
    priceEgp: 250,
    billingType: 'package',
    priceLabel: '250 جنيه مصري (السعر الإجمالي)',
    sessionsSummary: '10 حصص تفاعلية مباشرة',
    totalSessions: 10,
    sessionDurationMinutes: 45,
    status: 'active',
    imageUrl: '/src/assets/images/course_noor_bayan_1797242317532.jpg',
    description:
      'منهج متدرج يُعنى بتعليم القراءة العربية بالرسم القرآني عبر إتقان مخارج الحروف والحركات والتنوين والمدود والسكون، ليتمكن الدارس من قراءة المصحف الشريف بثقة وطلاقة.',
    outcomes: [
      'التمييز الدقيق بين الحروف المتقاربة مخرجًا وصفةً.',
      'إتقان الحركات الثلاث والتنوين والمدود الطبيعية والفرعية.',
      'القدرة على تهجي الكلمات القرآنية ووصلها قراءةً سليمة.',
      'التطبيق المباشر على قصار السور مع تصحيح الأداء.',
    ],
    syllabus: [
      { number: '01', title: 'الحروف الهجائية ومخارجها', summary: 'نطق الحروف مفخمة ومرققة بصورة صحيحة.' },
      { number: '02', title: 'الفتح والكسر والضم', summary: 'تطبيق الحركات القصيرة على كلمات قرآنية مختارة.' },
      { number: '03', title: 'المدود الأساسية', summary: 'المد بالألف والواو والياء وضبط الأزمنة.' },
      { number: '04', title: 'التنوين والسكون والشدة', summary: 'التدريب على التقاء الساكنين والوقف والابتداء.' },
      { number: '05', title: 'التطبيق على جزء عمّ', summary: 'قراءة متصلة ومراجعة شاملة في الحصص الختامية.' },
    ],
    enrollmentNotice:
      'يتم الالتحاق عبر تقديم طلب ومراجعته من إدارة الأكاديمية، ولا توجد بوابة دفع إلكتروني في هذه المرحلة.',
  },
  {
    id: 'course-tuhfa',
    slug: 'tuhfat-al-atfal',
    title: 'تحفة الأطفال',
    subtitle: 'دراسة وشرح متن تحفة الأطفال للشيخ سليمان الجمزوري مع التطبيق العملي',
    category: 'متون التجويد',
    level: 'المستوى التمهيدي والمتوسط',
    priceEgp: 250,
    billingType: 'package',
    priceLabel: '250 جنيه مصري (السعر الإجمالي)',
    sessionsSummary: '10 حصص تفاعلية مباشرة',
    totalSessions: 10,
    sessionDurationMinutes: 45,
    status: 'active',
    imageUrl: '/src/assets/images/course_tuhfat_atfal_1797242317435.jpg',
    description:
      'دورة تأصيلية في متن تحفة الأطفال تجمع بين فهم الأبيات وحفظها وتطبيق أحكام النون الساكنة والتنوين والميم الساكنة والمدود مباشرة أثناء التلاوة.',
    outcomes: [
      'فهم وحفظ أبيات متن تحفة الأطفال (61 بيتًا) بصورة ميسرة.',
      'إتقان أحكام النون الساكنة والتنوين والميم الساكنة.',
      'ضبط أنواع المدود وأقسام اللامات الساكنة عمليًا.',
      'الاستعداد التأهيلي لنيل الإجازة في المتن بعد الاختبار.',
    ],
    syllabus: [
      { number: '01', title: 'المقدمة وأحكام النون الساكنة', summary: 'الإظهار والإدغام والإقلاب والإخفاء مع الشواهد.' },
      { number: '02', title: 'النون والميم المشددتان والميم الساكنة', summary: 'ضبط زمن الغنة وأحكام الإخفاء الشفوي.' },
      { number: '03', title: 'لام أل ولام الفعل والمثلين والمتقاربين', summary: 'التمييز بين الإظهار والإدغام في اللامات.' },
      { number: '04', title: 'أقسام المد وأحكامه', summary: 'المد الطبيعي والفرعي واللازم بأنواعه.' },
      { number: '05', title: 'تسميع المتن والتطبيق القرآني', summary: 'مراجعة الأبيات والتطبيق على سورتي لقمان والكهف.' },
    ],
    enrollmentNotice:
      'يتم الالتحاق عبر تقديم طلب ومراجعته من إدارة الأكاديمية، وتعيين المعلم والجدول بعد القبول.',
  },
  {
    id: 'course-tajweed',
    slug: 'tajweed-correction',
    title: 'تصحيح التجويد',
    subtitle: 'تلاوة وتصحيح مستمر لضبط الأداء القرآني على يد معلم مجاز',
    category: 'تلاوة وتطبيق',
    level: 'جميع المستويات (بعد إتقان القراءة)',
    priceEgp: 250,
    billingType: 'monthly',
    priceLabel: '250 جنيه مصري شهريًا',
    sessionsSummary: 'اشتراك شهري متجدد بالمتابعة',
    totalSessions: null,
    sessionDurationMinutes: 45,
    status: 'active',
    imageUrl: '/src/assets/images/course_tajweed_mastery_1797242317868.jpg',
    description:
      'برنامج تطبيقي أسبوعي يركز على تصحيح اللحن الجلي والخفي في التلاوة، ومعالجة المخارج والصفات والوقف والابتداء مع سجل متابعة دقيق لكل جلسة.',
    outcomes: [
      'تقويم النطق وتلافي الأخطاء الشائعة في التلاوة.',
      'الالتزام بأزمنة الغنن والمدود ومراتب التفخيم والترقيق.',
      'تقارير أداء وملاحظات تلاوة مكتوبة بعد كل حصة.',
      'خطة تلاوة متدرجة تناسب وقت الطالب ومستواه.',
    ],
    syllabus: [
      { number: '01', title: 'تقييم المستوى وتحديد خطة التلاوة', summary: 'تحديد نقاط القوة والمواضع المحتاجة لتدريب.' },
      { number: '02', title: 'تصحيح المخارج والصفات', summary: 'تطبيق عملي على الحروف اللثوية والمفخمة والمستفلة.' },
      { number: '03', title: 'إتقان التلاوة المتصلة', summary: 'الوقف والابتداء وتنغيم الأداء وفق القواعد.' },
      { number: '04', title: 'مراجعة شهرية شاملة', summary: 'تقييم التقدم وتحديث الورد الشهري.' },
    ],
    enrollmentNotice:
      'اشتراك شهري يُعتمد عبر مراجعة الإدارة لطلب الالتحاق وتحديد المواعيد المناسبة مع المعلم.',
  },
];

export const DEFAULT_ACADEMY_SETTINGS: AcademySettings = {
  academyName: 'أكاديمية اقرأ ورتل',
  tagline: 'منهج متدرج في تعليم القرآن الكريم وعلوم التجويد بالمشافهة والإجازة',
  enrollmentOpen: true,
  teacherApplicationsOpen: true,
  reviewPolicyText:
    'يتم قبول الطلاب والمعلمين بعد مراجعة الإدارة لطلب الالتحاق وتحديد المواعيد المناسبة دون دفع إلكتروني في المرحلة الحالية.',
  contactEmail: 'admissions@iqra-rattil.academy',
  contactPhone: '+20 100 000 0000',
  workingHours: 'يوميًا من 9 صباحًا حتى 10 مساءً بتوقيت القاهرة',
};

export const INITIAL_ACADEMY_STATE: AcademyState = {
  courses: CANONICAL_COURSES,
  teachers: [],
  students: [],
  enrollmentRequests: [],
  classrooms: [],
  schedules: [],
  sessions: [],
  attendance: [],
  studentProgress: [],
  recitationNotes: [],
  announcements: [],
  activityLogs: [],
  settings: DEFAULT_ACADEMY_SETTINGS,
  auth: {
    uid: null,
    role: 'visitor',
    name: 'زائر',
    email: '',
    emailVerified: false,
    authReady: false,
  },
};
