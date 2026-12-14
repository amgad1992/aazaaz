import React, { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { getCourseStatusLabel } from '../../domain/academyLogic';
import { ResilientImage } from '../../components/IslamicPatterns';
import { StatusAlert } from '../../components/StateFeedback';

export function CoursesPage() {
  const { state, navigate } = useAcademy();
  const [filter, setFilter] = useState<string>('الكل');

  const categories = ['الكل', 'تأسيس', 'متون التجويد', 'تلاوة وتطبيق'];
  const filtered =
    filter === 'الكل'
      ? state.courses
      : state.courses.filter((c) => c.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      {/* Header & Filter */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-sm font-medium text-[#936E2A]">المناهج والرسوم</p>
          <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">
            الدورات التعليمية المعتمدة
          </h1>
          <p className="text-sm sm:text-base text-[#4A5954] leading-relaxed">
            ثلاثة مسارات تعليمية واضحة الأسعار وعدد الحصص، مناسبة للمبتدئ والمتقن على حد سواء.
          </p>
        </div>

        {/* Interactive Filter Control */}
        <div
          role="tablist"
          aria-label="تصفية الدورات حسب التصنيف"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F2ECE0] border border-[#E5DEC9] rounded-xl self-start"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={filter === cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === cat
                  ? 'bg-[#0E3B2E] text-[#FAF7F0]'
                  : 'text-[#4A5954] hover:text-[#0E3B2E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Transparent Enrollment Notice */}
      <StatusAlert
        type="info"
        title="آلية الالتحاق والرسوم"
        message="الأسعار موضحة بالكامل لكل دورة. يتم الالتحاق عبر تقديم طلب ومراجعته بواسطة الإدارة ثم تعيين المعلم والجدول، ولا تتوفر بوابة دفع إلكتروني في هذه المرحلة."
      />

      {/* Courses List */}
      <div className="space-y-8">
        {filtered.map((course) => (
          <article
            key={course.id}
            className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto bg-[#F2ECE0]">
              <ResilientImage
                src={course.imageUrl}
                alt={course.title}
                fallbackTitle={course.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-8 p-7 lg:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5954]">
                  <span>{course.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{course.level}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">مدة الحصة {course.sessionDurationMinutes} دقيقة</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      course.status === 'active' ? 'text-[#0E3B2E]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {getCourseStatusLabel(course.status)}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <h2 className="font-editorial text-3xl font-bold text-[#0E3B2E]">
                    {course.title}
                  </h2>
                  <p className="font-editorial text-2xl font-bold text-[#936E2A] tabular-nums">
                    {course.priceLabel}
                  </p>
                </div>

                <p className="text-sm text-[#4A5954] leading-relaxed">{course.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {course.outcomes.slice(0, 4).map((outcome, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#16231F]">
                      <Check className="w-4 h-4 text-[#0E3B2E] shrink-0 mt-0.5" />
                      <span>{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-[#E5DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#4A5954] tabular-nums">
                  نظام البرنامج: <strong className="text-[#16231F]">{course.sessionsSummary}</strong>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('course-detail', { courseSlug: course.slug })}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>عرض المنهج والتفاصيل</span>
                  </button>
                  <button
                    type="button"
                    disabled={course.status === 'inactive'}
                    onClick={() => navigate('student-apply', { courseSlug: course.slug })}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>
                      {course.status === 'inactive' ? 'التسجيل موقوف مؤقتًا' : 'تقديم طلب الالتحاق'}
                    </span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
