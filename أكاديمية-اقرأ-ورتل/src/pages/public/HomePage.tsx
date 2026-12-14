import React from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Users } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { ArchDivider, ResilientImage, RubElHizbOrnament } from '../../components/IslamicPatterns';

export function HomePage() {
  const { state, navigate } = useAcademy();

  return (
    <div className="bg-[#FAF7F0]">
      {/* Editorial Asymmetric Hero */}
      <section className="relative overflow-hidden border-b border-[#E5DEC9]">
        <div className="islamic-lattice-bg absolute inset-0 opacity-65 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-between py-2 transition-opacity duration-300">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#936E2A] font-medium">
                  <RubElHizbOrnament className="w-5 h-5 text-[#B68D40] shrink-0" animate />
                  <span className="whitespace-nowrap">منهج التلقي والمشافهة</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">تعليم القرآن الكريم وعلوم التجويد</span>
                </div>

                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#0E3B2E] leading-[1.22]">
                  أكاديمية اقرأ ورتل: تلاوةٌ متقنة بسندٍ متّصل وعنايةٍ فردية
                </h1>

                <p className="text-base sm:text-lg text-[#4A5954] max-w-2xl leading-[1.85]">
                  بيئة تعليمية معاصرة تجمع بين أصالة الإقراء القرآني ووضوح المتابعة الرقمية؛ من تأسيس
                  القراءة بنور البيان، مرورًا بمتن تحفة الأطفال، وصولًا إلى تصحيح التجويد التطبيقي
                  عبر فصول مباشرة بإشراف معلمين مجازين.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('student-apply')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>تقديم طلب التحاق طالب</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('courses')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    استعراض الدورات والأسعار
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('teacher-apply')}
                    className="text-sm font-medium text-[#936E2A] hover:text-[#0E3B2E] underline underline-offset-4 px-2 py-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    انضم كمعلم مجاز
                  </button>
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-[#E5DEC9] text-xs sm:text-sm text-[#4A5954] leading-relaxed">
                آلية القبول: يتم الالتحاق عبر تقديم طلب ومراجعته من إدارة الأكاديمية لتعيين المعلم
                المناسب والجدول، ولا تتوفر مدفوعات إلكترونية في المرحلة الحالية.
              </div>
            </div>

            {/* Illuminated Arch Image Column */}
            <div className="lg:col-span-5 flex">
              <div className="relative w-full min-h-[320px] lg:min-h-[440px] rounded-t-[140px] rounded-b-2xl overflow-hidden border border-[#B68D40]/40 bg-[#08241C]">
                <ResilientImage
                  src="/src/assets/images/hero_quran_sanctuary_1797242318744.jpg"
                  alt="مصحف مفتوح على رحل خشبي داخل قاعة تعليمية هادئة بطراز إسلامي معاصر"
                  fallbackTitle="أكاديمية اقرأ ورتل"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08241C]/85 via-[#08241C]/20 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 text-[#FAF7F0]">
                  <p className="font-quran-text text-xl sm:text-2xl text-[#D4B46A] mb-1">
                    ﴿وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا﴾
                  </p>
                  <p className="text-xs text-[#FAF7F0]/85">
                    مسار تعليمي متكامل يربط بين إتقان التلاوة وانضباط المتابعة
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Structural Overview Strip (Full-Width Row Below Hero Split) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-[#E5DEC9]">
            <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
              <p className="text-xs text-[#4A5954] mb-1">المسارات التعليمية</p>
              <p className="font-editorial text-2xl font-bold text-[#0E3B2E] tabular-nums">
                3 مسارات متدرجة
              </p>
            </div>
            <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
              <p className="text-xs text-[#4A5954] mb-1">الرسوم الموحدة</p>
              <p className="font-editorial text-2xl font-bold text-[#0E3B2E] tabular-nums">
                250 جنيه مصري
              </p>
            </div>
            <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
              <p className="text-xs text-[#4A5954] mb-1">نظام الدراسة</p>
              <p className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                فصول مباشرة فردية
              </p>
            </div>
            <div className="bg-white border border-[#E5DEC9] rounded-xl p-5">
              <p className="text-xs text-[#4A5954] mb-1">اعتماد القبول</p>
              <p className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                مراجعة إدارية دقيقة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Methodology (Editorial Numbering) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-[#936E2A]">منهجية التعليم والمتابعة</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0E3B2E]">
              رحلة تعلم واضحة من التقديم حتى الإتقان
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('about')}
            className="text-sm font-medium text-[#0E3B2E] hover:text-[#936E2A] underline underline-offset-4 self-start md:self-auto cursor-pointer whitespace-nowrap shrink-0"
          >
            تعرف على رسالة الأكاديمية
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white border border-[#E5DEC9] rounded-xl p-7 space-y-4">
            <span className="font-editorial text-3xl font-bold text-[#B68D40] tabular-nums block">
              01
            </span>
            <h3 className="font-editorial text-2xl font-bold text-[#16231F]">
              تقييم الطلب وتعيين المعلم
            </h3>
            <p className="text-sm text-[#4A5954] leading-relaxed">
              تراجع الإدارة طلب التحاق الطالب بعناية لتحديد مستواه الفعلي وإسناده إلى معلم مناسب
              ضمن جدول مواعيد ثابت.
            </p>
          </div>
          <div className="bg-white border border-[#E5DEC9] rounded-xl p-7 space-y-4">
            <span className="font-editorial text-3xl font-bold text-[#B68D40] tabular-nums block">
              02
            </span>
            <h3 className="font-editorial text-2xl font-bold text-[#16231F]">
              تلقي مباشر وتطبيق عملي
            </h3>
            <p className="text-sm text-[#4A5954] leading-relaxed">
              حصص مباشرة تفاعلية تركز على المشافهة وتصحيح مخارج الحروف وأحكام التجويد خطوة بخطوة
              دون تشتيت.
            </p>
          </div>
          <div className="bg-white border border-[#E5DEC9] rounded-xl p-7 space-y-4">
            <span className="font-editorial text-3xl font-bold text-[#B68D40] tabular-nums block">
              03
            </span>
            <h3 className="font-editorial text-2xl font-bold text-[#16231F]">
              توثيق الحضور وملاحظات التلاوة
            </h3>
            <p className="text-sm text-[#4A5954] leading-relaxed">
              يحصل الطالب بعد كل جلسة على سجل حضور وملاحظات تلاوة مكتوبة توضح مواضع الإجادة وما
              يحتاج إلى مراجعة.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ArchDivider />
      </div>

      {/* Section 3: The 3 Core Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-medium text-[#936E2A]">البرامج المعتمدة</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0E3B2E]">
              الدورات التعليمية وخطط الالتحاق
            </h2>
            <p className="text-sm text-[#4A5954] leading-relaxed">
              توضّح كل دورة التكلفة وعدد الحصص بشفافية تامة، ويُستكمل الالتحاق بعد مراجعة الإدارة
              لطلب التسجيل.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('courses')}
            className="px-5 py-2.5 bg-[#F2ECE0] text-[#0E3B2E] border border-[#E5DEC9] text-sm font-medium rounded-lg hover:bg-[#E5DEC9]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            مقارنة الدورات الثلاث
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {state.courses.map((course) => (
            <article
              key={course.id}
              className="bg-white border border-[#E5DEC9] rounded-xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#B68D40]"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-[#F2ECE0]">
                  <ResilientImage
                    src={course.imageUrl}
                    alt={course.title}
                    fallbackTitle={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs text-[#4A5954]">
                    <span>{course.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.level}</span>
                  </div>

                  <h3 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                    {course.title}
                  </h3>

                  <p className="text-sm text-[#4A5954] leading-relaxed">{course.subtitle}</p>

                  <div className="pt-4 border-t border-[#E5DEC9] space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[#4A5954]">الرسوم</span>
                      <span className="font-semibold text-[#0E3B2E] tabular-nums">
                        {course.priceLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#4A5954]">نظام الحصص</span>
                      <span className="font-medium text-[#16231F] tabular-nums">
                        {course.sessionsSummary}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('course-detail', { courseSlug: course.slug })}
                  className="flex-1 py-2.5 px-4 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors whitespace-nowrap cursor-pointer"
                >
                  تفاصيل الدورة
                </button>
                <button
                  type="button"
                  onClick={() => navigate('student-apply', { courseSlug: course.slug })}
                  className="py-2.5 px-4 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors whitespace-nowrap cursor-pointer"
                >
                  طلب التحاق
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 4: Interactive Quran Preview + Teachers Band */}
      <section className="bg-[#0E3B2E] text-[#FAF7F0] py-16 lg:py-20 my-8 relative overflow-hidden">
        <div className="islamic-lattice-dark absolute inset-0 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-medium text-[#D4B46A]">المصحف التفاعلي وأحكام التجويد</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#FAF7F0]">
              تدرّب على مواضع الغنة والإدغام والإخفاء داخل المصحف الرقمي
            </h2>
            <p className="text-sm sm:text-base text-[#FAF7F0]/80 leading-relaxed max-w-2xl">
              وفّرنا ركنًا خاصًا للقرآن الكريم يتيح تصفح السور المختارة مع تمييز أحكام التجويد
              بالرموز واللون معًا، وعرض التفسير الميسر لكل آية استعدادًا للحصة المباشرة.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => navigate('quran')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4B46A] text-[#08241C] text-sm font-semibold rounded-lg hover:bg-[#E2C580] transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>فتح صفحة القرآن الكريم</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('teachers')}
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#FAF7F0]/30 text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>تعرّف على المعلمين</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#08241C]/90 border border-[#D4B46A]/30 rounded-xl p-7 space-y-5">
            <div className="flex items-center justify-between text-xs text-[#D4B46A]">
              <span>نموذج من المصحف التفاعلي</span>
              <span>سورة الفاتحة</span>
            </div>
            <p className="font-quran-text text-2xl sm:text-3xl text-center text-[#FAF7F0] py-3">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿١﴾ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ﴿٢﴾
            </p>
            <div className="pt-4 border-t border-[#145340] flex items-center justify-between text-xs text-[#FAF7F0]/75">
              <span>تفسير ميسر وأحكام تجويدية مرمّزة</span>
              <span>متاح لجميع الزوار والطلاب</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Portal Previews & Contact Conversion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E5DEC9] rounded-xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#936E2A]">رحلة الطالب</p>
              <h3 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                هل ترغب في بدء مسارك القرآني؟
              </h3>
              <p className="text-sm text-[#4A5954] leading-relaxed">
                اختر دورتك وقدّم طلب الالتحاق في دقائق. بعد مراجعة الإدارة ستظهر تفاصيل معلمك
                وجدولك الأسبوعي في بوابة الطالب.
              </p>
              <ul className="space-y-2 pt-2 text-sm text-[#16231F]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0E3B2E] shrink-0" />
                  <span>متابعة حالة الطلب خطوة بخطوة</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0E3B2E] shrink-0" />
                  <span>قائمة استعداد قبل دخول الحصة وملاحظات بعد التلاوة</span>
                </li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('student-apply')}
                className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors cursor-pointer"
              >
                تسجيل طالب جديد
              </button>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-5 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors cursor-pointer"
              >
                دخول بوابة الطالب
              </button>
            </div>
          </div>

          <div className="bg-[#F2ECE0] border border-[#E5DEC9] rounded-xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#936E2A]">للمعلمين المجازين والاستفسارات</p>
              <h3 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                انضم إلى الهيئة التعليمية أو تواصل مع الإدارة
              </h3>
              <p className="text-sm text-[#4A5954] leading-relaxed">
                نستقبل طلبات المعلمين المجازين في القرآن الكريم ومتون التجويد مع إتاحة لوحة خاصة
                لإدارة الطلاب والجدول وتسجيل الحضور وملاحظات التلاوة.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('teacher-apply')}
                className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors cursor-pointer"
              >
                تقديم طلب انضمام معلم
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-5 py-2.5 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#FAF7F0] transition-colors cursor-pointer"
              >
                تواصل معنا
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
