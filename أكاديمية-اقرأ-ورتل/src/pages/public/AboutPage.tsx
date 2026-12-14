import React from 'react';
import { useAcademy } from '../../context/AcademyContext';
import { ArchDivider, RubElHizbOrnament } from '../../components/IslamicPatterns';

export function AboutPage() {
  const { navigate, state } = useAcademy();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
      {/* Header */}
      <section className="max-w-3xl space-y-4">
        <div className="flex items-center gap-2.5 text-sm text-[#936E2A] font-medium">
          <RubElHizbOrnament className="w-5 h-5" />
          <span>من نحن</span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#0E3B2E] leading-tight">
          رسالة {state.settings.academyName} في خدمة كتاب الله
        </h1>
        <p className="text-base sm:text-lg text-[#4A5954] leading-[1.85]">
          انطلقت الأكاديمية لتقديم تعليم قرآني منضبط يجمع بين التلقي المباشر على يد معلمين مجازين،
          وبين التنظيم الإداري الواضح الذي ييسر على الطالب والمعلم متابعة الحصص والتقدم دون تعقيد.
        </p>
      </section>

      <ArchDivider />

      {/* Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-7">
        <div className="bg-white border border-[#E5DEC9] rounded-xl p-7 space-y-3">
          <span className="font-editorial text-2xl font-bold text-[#B68D40] tabular-nums block">
            01
          </span>
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">الأصالة والإسناد</h2>
          <p className="text-sm text-[#4A5954] leading-relaxed">
            اعتماد المتون المعتبرة كتحفة الأطفال ومنهج نور البيان مع تصحيح الأداء القرآني بالمشافهة
            المباشرة.
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] rounded-xl p-7 space-y-3">
          <span className="font-editorial text-2xl font-bold text-[#B68D40] tabular-nums block">
            02
          </span>
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">المراجعة قبل التسكين</h2>
          <p className="text-sm text-[#4A5954] leading-relaxed">
            لا يتم الالتحاق عشوائيًا؛ بل تراجع الإدارة كل طلب تسجيل لتعيين المعلم الأنسب وتنسيق
            الموعد الأسبوعي الملائم للطالب.
          </p>
        </div>
        <div className="bg-white border border-[#E5DEC9] rounded-xl p-7 space-y-3">
          <span className="font-editorial text-2xl font-bold text-[#B68D40] tabular-nums block">
            03
          </span>
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">الشفافية والوضوح</h2>
          <p className="text-sm text-[#4A5954] leading-relaxed">
            رسوم واضحة ومحددة لكل دورة، وسجل مكتوب للحضور وملاحظات التلاوة يطّلع عليه الطالب أولًا
            بأول.
          </p>
        </div>
      </section>

      {/* Admission Policy Box */}
      <section className="bg-[#0E3B2E] text-[#FAF7F0] rounded-2xl p-8 lg:p-10 islamic-lattice-dark">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-medium text-[#D4B46A]">سياسة القبول الحالية</p>
          <h2 className="font-editorial text-3xl font-bold">كيف تبدأ الدراسة في الأكاديمية؟</h2>
          <p className="text-sm sm:text-base text-[#FAF7F0]/85 leading-relaxed">
            {state.settings.reviewPolicyText}
          </p>
          <div className="pt-4 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => navigate('courses')}
              className="px-5 py-2.5 bg-[#D4B46A] text-[#08241C] text-sm font-semibold rounded-lg hover:bg-[#E2C580] transition-colors cursor-pointer"
            >
              تصفح الدورات المتاحة
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-5 py-2.5 border border-[#FAF7F0]/35 text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              تواصل مع الإدارة
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
