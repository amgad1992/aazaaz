export type TajweedRuleKey = 'ghunnah' | 'idgham' | 'ikhfa' | 'qalqalah' | 'madd';

export interface TajweedRuleInfo {
  key: TajweedRuleKey;
  label: string;
  symbol: string;
  colorClass: string;
  badgeBgClass: string;
  description: string;
}

export interface AyahSegment {
  text: string;
  rule?: TajweedRuleKey;
  hint?: string;
}

export interface AyahItem {
  number: number;
  segments: AyahSegment[];
  tafsir: string;
}

export interface SurahItem {
  id: string;
  number: number;
  name: string;
  revelationType: 'مكية' | 'مدنية';
  ayahCount: number;
  bismillah: boolean;
  summary: string;
  ayahs: AyahItem[];
}

export const TAJWEED_RULES: Record<TajweedRuleKey, TajweedRuleInfo> = {
  ghunnah: {
    key: 'ghunnah',
    label: 'غنة مشددة',
    symbol: 'غ',
    colorClass: 'text-[#0E6B4E] underline decoration-[#0E6B4E]/50 decoration-2 underline-offset-8',
    badgeBgClass: 'bg-[#E6F4EF] text-[#0E3B2E] border-[#0E6B4E]/30',
    description: 'صوت يخرج من الخيشوم مقداره حركتان في النون والميم المشددتين.',
  },
  idgham: {
    key: 'idgham',
    label: 'إدغام',
    symbol: 'د',
    colorClass: 'text-[#8C5B1A] underline decoration-[#B68D40]/60 decoration-2 underline-offset-8',
    badgeBgClass: 'bg-[#F8EFE0] text-[#7A4E14] border-[#B68D40]/35',
    description: 'إدخال حرف ساكن في حرف متحرك بحيث يصيران حرفًا واحدًا مشددًا.',
  },
  ikhfa: {
    key: 'ikhfa',
    label: 'إخفاء حقيقي',
    symbol: 'خ',
    colorClass: 'text-[#1D4E89] underline decoration-[#1D4E89]/50 decoration-2 underline-offset-8',
    badgeBgClass: 'bg-[#E9F1FA] text-[#163B68] border-[#1D4E89]/30',
    description: 'النطق بالنون الساكنة أو التنوين بصفة بين الإظهار والإدغام مع بقاء الغنة.',
  },
  qalqalah: {
    key: 'qalqalah',
    label: 'قلقلة',
    symbol: 'ق',
    colorClass: 'text-[#9B2C2C] underline decoration-[#9B2C2C]/50 decoration-2 underline-offset-8',
    badgeBgClass: 'bg-[#FBEAEA] text-[#7A1E1E] border-[#9B2C2C]/30',
    description: 'اضطراب الصوت عند النطق بأحد حروف (قطب جد) الساكنة حتى يُسمع له نبرة قوية.',
  },
  madd: {
    key: 'madd',
    label: 'مد واجب / لازم',
    symbol: 'م',
    colorClass: 'text-[#6B3FA0] underline decoration-[#6B3FA0]/50 decoration-2 underline-offset-8',
    badgeBgClass: 'bg-[#F2ECFA] text-[#4E2B7A] border-[#6B3FA0]/30',
    description: 'إطالة الصوت بحرف المد بمقدار ٤ إلى ٦ حركات عند التقاء الهمز أو السكون.',
  },
};

export const QURAN_SURAHS: SurahItem[] = [
  {
    id: 'fatiha',
    number: 1,
    name: 'سورة الفاتحة',
    revelationType: 'مكية',
    ayahCount: 7,
    bismillah: false,
    summary: 'أم الكتاب وأعظم سورة في القرآن الكريم، افتُتِح بها المصحف وتُقرأ في كل ركعة.',
    ayahs: [
      {
        number: 1,
        segments: [
          { text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
        ],
        tafsir: 'ابتداءٌ بذكر الله مستعينًا به، متصفًا بالرحمة الواسعة والرحمة الخاصة بعباده.',
      },
      {
        number: 2,
        segments: [
          { text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ' },
        ],
        tafsir: 'الثناء الكامل على الله تعالى بجميع محامده، فهو الخالق المربي لجميع المخلوقات.',
      },
      {
        number: 3,
        segments: [
          { text: 'الرَّحْمَٰنِ الرَّحِيمِ' },
        ],
        tafsir: 'ذو الرحمة الشاملة لكل الخلائق، والرحمة الخاصة بالمؤمنين.',
      },
      {
        number: 4,
        segments: [
          { text: 'مَالِكِ يَوْمِ الدِّينِ' },
        ],
        tafsir: 'المتفرد بالملك والحكم يوم الحساب والجزاء.',
      },
      {
        number: 5,
        segments: [
          { text: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ' },
        ],
        tafsir: 'إفراد الله بالعبادة والذل، وطلب العون منه وحده في كل شؤون الدنيا والآخرة.',
      },
      {
        number: 6,
        segments: [
          { text: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ' },
        ],
        tafsir: 'دعاء بطلب الدلالة والتثبيت على الطريق الواضح الموصل إلى رضا الله.',
      },
      {
        number: 7,
        segments: [
          { text: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا ' },
          { text: 'الضَّالِّينَ', rule: 'madd', hint: 'مد لازم كلمي مثقل (٦ حركات)' },
        ],
        tafsir: 'طريق الأنبياء والصالحين، بعيدًا عن مسالك المعاندين والتائهين عن الحق.',
      },
    ],
  },
  {
    id: 'ala',
    number: 87,
    name: 'سورة الأعلى',
    revelationType: 'مكية',
    ayahCount: 19,
    bismillah: true,
    summary: 'سورة تبرز تنزيه الله تعالى، وتذكّر بوحي القرآن ويسر تلاوته وتزكية النفس.',
    ayahs: [
      {
        number: 1,
        segments: [
          { text: 'سَبِّحِ اسْمَ رَبِّكَ الْأَعْلَى' },
        ],
        tafsir: 'نزّه اسم ربك العظيم الذي علا قدره وشأنه فوق كل شيء.',
      },
      {
        number: 2,
        segments: [
          { text: 'الَّذِي خَلَقَ فَسَوَّىٰ' },
        ],
        tafsir: 'أبدع المخلوقات وأحسن خلقها وتقديرها.',
      },
      {
        number: 3,
        segments: [
          { text: 'وَالَّذِي ' },
          { text: 'قَدَّرَ', rule: 'qalqalah', hint: 'مراعاة تفخيم القاف ووضوح الحرف' },
          { text: ' فَهَدَىٰ' },
        ],
        tafsir: 'قدّر لكل مخلوق رزقه وأجله وهداه لما يصلح به شأنه.',
      },
      {
        number: 6,
        segments: [
          { text: 'سَنُقْرِئُكَ', rule: 'qalqalah', hint: 'قلقلة صغرى في حرف القاف الساكن' },
          { text: ' فَلَا تَنسَىٰ', rule: 'ikhfa', hint: 'إخفاء حقيقي للنون الساكنة عند السين' },
        ],
        tafsir: 'بشارة للنبي صلى الله عليه وسلم بحفظ القرآن في صدره دون نسيان.',
      },
      {
        number: 14,
        segments: [
          { text: 'قَدْ أَفْلَحَ مَن ' },
          { text: 'تَزَكَّىٰ', rule: 'ikhfa', hint: 'إخفاء حقيقي: من تزكى' },
        ],
        tafsir: 'فاز ونجح من طهّر نفسه بالإيمان والعمل الصالح.',
      },
      {
        number: 15,
        segments: [
          { text: 'وَذَكَرَ اسْمَ رَبِّهِ فَصَلَّىٰ' },
        ],
        tafsir: 'داوم على ذكر الله وأقام الصلاة خاشعًا.',
      },
    ],
  },
  {
    id: 'ikhlas',
    number: 112,
    name: 'سورة الإخلاص',
    revelationType: 'مكية',
    ayahCount: 4,
    bismillah: true,
    summary: 'سورة تعدل ثلث القرآن، تقرّر توحيد الله الخالص ونفي الشريك والمثيل.',
    ayahs: [
      {
        number: 1,
        segments: [
          { text: 'قُلْ هُوَ اللَّهُ أَحَدٌ', rule: 'qalqalah', hint: 'قلقلة كبرى على الدال عند الوقف' },
        ],
        tafsir: 'أخبر أن الله واحد منفرد بالألوهية والربوبية والأسماء الحسنى.',
      },
      {
        number: 2,
        segments: [
          { text: 'اللَّهُ الصَّمَدُ', rule: 'qalqalah', hint: 'قلقلة كبرى على الدال عند الوقف' },
        ],
        tafsir: 'السيد الكامل الذي تقصده الخلائق في جميع حوائجها.',
      },
      {
        number: 3,
        segments: [
          { text: 'لَمْ يَلِدْ', rule: 'qalqalah', hint: 'قلقلة صغرى في الدال الساكنة' },
          { text: ' وَلَمْ يُولَدْ', rule: 'qalqalah', hint: 'قلقلة كبرى في الدال الموقوف عليها' },
        ],
        tafsir: 'منزّه عن الولد والوالد لانتفاء الحاجة والنظير.',
      },
      {
        number: 4,
        segments: [
          { text: 'وَلَمْ يَكُن لَّهُ', rule: 'idgham', hint: 'إدغام كامل بغير غنة: يكن له' },
          { text: ' كُفُوًا أَحَدٌ', rule: 'qalqalah', hint: 'قلقلة كبرى عند الوقف على الدال' },
        ],
        tafsir: 'ليس له مكافئ ولا شبيه ولا مثيل سبحانه.',
      },
    ],
  },
  {
    id: 'falaq',
    number: 113,
    name: 'سورة الفلق',
    revelationType: 'مكية',
    ayahCount: 5,
    bismillah: true,
    summary: 'إحدى المعوذتين، تعلم المسلم الاعتصام بالله من كل شر ظاهر وخفي.',
    ayahs: [
      {
        number: 1,
        segments: [
          { text: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', rule: 'qalqalah', hint: 'قلقلة كبرى في القاف عند الوقف' },
        ],
        tafsir: 'ألتجئ وأتحصن برب الصبح الذي يفلق الظلام بنوره.',
      },
      {
        number: 2,
        segments: [
          { text: 'مِن شَرِّ', rule: 'ikhfa', hint: 'إخفاء حقيقي للنون الساكنة عند الشين' },
          { text: ' مَا خَلَقَ', rule: 'qalqalah', hint: 'قلقلة في القاف عند الوقف' },
        ],
        tafsir: 'من أذى جميع المخلوقات التي قد يصدر منها الشر.',
      },
      {
        number: 3,
        segments: [
          { text: 'وَمِن شَرِّ', rule: 'ikhfa', hint: 'إخفاء حقيقي مع غنة مرققة' },
          { text: ' غَاسِقٍ إِذَا وَقَبَ', rule: 'qalqalah', hint: 'قلقلة الباء الموقوف عليها' },
        ],
        tafsir: 'ومن شر الليل إذا أظلم واشتد سواده.',
      },
      {
        number: 4,
        segments: [
          { text: 'وَمِن شَرِّ ', rule: 'ikhfa', hint: 'إخفاء حقيقي' },
          { text: 'النَّفَّاثَاتِ', rule: 'ghunnah', hint: 'غنة مشددة في النون بمقدار حركتين' },
          { text: ' فِي الْعُقَدِ', rule: 'qalqalah', hint: 'قلقلة الدال عند الوقف' },
        ],
        tafsir: 'ومن شر السواحر اللاتي ينفثن في العقد للأذى.',
      },
      {
        number: 5,
        segments: [
          { text: 'وَمِن شَرِّ', rule: 'ikhfa', hint: 'إخفاء حقيقي' },
          { text: ' حَاسِدٍ إِذَا حَسَدَ', rule: 'qalqalah', hint: 'قلقلة الدال عند الوقف' },
        ],
        tafsir: 'ومن شر الحاسد الذي يتمنى زوال النعمة عن غيره.',
      },
    ],
  },
  {
    id: 'nas',
    number: 114,
    name: 'سورة الناس',
    revelationType: 'مكية',
    ayahCount: 6,
    bismillah: true,
    summary: 'خاتمة المصحف الشريف، وفيها الاستعاذة برب الناس وملكهم وإلههم من الوسوسة.',
    ayahs: [
      {
        number: 1,
        segments: [
          { text: 'قُلْ أَعُوذُ بِرَبِّ ' },
          { text: 'النَّاسِ', rule: 'ghunnah', hint: 'غنة مشددة في النون بمقدار حركتين' },
        ],
        tafsir: 'أستجير برب البشر المدبر لشؤونهم.',
      },
      {
        number: 2,
        segments: [
          { text: 'مَلِكِ ' },
          { text: 'النَّاسِ', rule: 'ghunnah', hint: 'غنة مشددة في النون' },
        ],
        tafsir: 'المتصرف فيهم تصرف الملك القادر.',
      },
      {
        number: 3,
        segments: [
          { text: 'إِلَٰهِ ' },
          { text: 'النَّاسِ', rule: 'ghunnah', hint: 'غنة مشددة في النون' },
        ],
        tafsir: 'معبودهم الحق الذي لا يستحق العبادة سواه.',
      },
      {
        number: 4,
        segments: [
          { text: 'مِن شَرِّ', rule: 'ikhfa', hint: 'إخفاء حقيقي للنون عند الشين' },
          { text: ' الْوَسْوَاسِ الْخَنَّاسِ', rule: 'ghunnah', hint: 'غنة مشددة في النون' },
        ],
        tafsir: 'من شر الشيطان الذي يلقي الوساوس ويختفي عند ذكر الله.',
      },
      {
        number: 5,
        segments: [
          { text: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ ' },
          { text: 'النَّاسِ', rule: 'ghunnah', hint: 'غنة مشددة' },
        ],
        tafsir: 'الذي يبث خواطر السوء في قلوب البشر.',
      },
      {
        number: 6,
        segments: [
          { text: 'مِنَ الْجِنَّةِ', rule: 'ghunnah', hint: 'غنة مشددة في النون' },
          { text: ' وَالنَّاسِ', rule: 'ghunnah', hint: 'غنة مشددة في النون' },
        ],
        tafsir: 'سواء كان الموسوس من شياطين الجن أو شياطين الإنس.',
      },
    ],
  },
];
