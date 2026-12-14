import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { getCourseBySlug, getCourseStatusLabel } from '../../domain/academyLogic';
import { ResilientImage } from '../../components/IslamicPatterns';
import { StatusAlert } from '../../components/StateFeedback';

export function CourseDetailPage() {
  const { state, selectedCourseSlug, navigate } = useAcademy();
  const course = getCourseBySlug(state.courses, selectedCourseSlug) || state.courses[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-12">
      {/* Breadcrumb Back */}
      <button
        type="button"
        onClick={() => navigate('courses')}
        className="inline-flex items-center gap-2 text-sm text-[#4A5954] hover:text-[#0E3B2E] cursor-pointer"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة إلى الدورات التعليمية</span>
      </button>

      {/* Course Header Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#936E2A] font-medium">
              <span>{course.category}</span>
              <span aria-hidden="true">·</span>
              <span>{course.level}</span>
              <span aria-hidden="true">·</span>
              <span className={course.status === 'active' ? 'text-[#0E3B2E]' : 'text-[#9B2C2C]'}>
                {getCourseStatusLabel(course.status)}
              </span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#0E3B2E]">
              {course.title}
            </h1>
            <p className="text-base sm:text-lg text-[#4A5954] leading-relaxed">
              {course.description}
            </p>
          </div>

          <div className="bg-white border border-[#E5DEC9] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <p className="text-xs text-[#4A5954] mb-1">التكلفة</p>
              <p className="font-editorial text-xl font-bold text-[#0E3B2E] tabular-nums">
                {course.priceLabel}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4A5954] mb-1">نظام الحصص</p>
              <p className="font-medium text-sm text-[#16231F] tabular-nums">
                {course.sessionsSummary}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4A5954] mb-1">مدة الحصة</p>
              <p className="font-medium text-sm text-[#16231F] tabular-nums">
                {course.sessionDurationMinutes} دقيقة مباشرة
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={course.status === 'inactive'}
              onClick={() => navigate('student-apply', { courseSlug: course.slug })}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>
                {course.status === 'inactive'
                  ? 'التسجيل في هذه الدورة موقوف مؤقتًا'
                  : 'تقديم طلب الالتحاق بهذه الدورة'}
              </span>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-5 py-3 bg-white border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#F2ECE0] transition-colors cursor-pointer"
            >
              استفسار قبل التسجيل
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E5DEC9] bg-[#F2ECE0] min-h-[280px]">
          <ResilientImage
            src={course.imageUrl}
            alt={course.title}
            fallbackTitle={course.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <StatusAlert
        type="info"
        title="ملاحظة القبول والمراجعة"
        message={course.enrollmentNotice}
      />

      {/* Syllabus & Outcomes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-xl p-7 space-y-6">
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
            محاور المنهج والخطة الدراسية
          </h2>
          <div className="divide-y divide-[#E5DEC9]">
            {course.syllabus.map((unit) => (
              <div key={unit.number} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                <span className="font-editorial text-xl font-bold text-[#B68D40] tabular-nums shrink-0 mt-0.5">
                  {unit.number}
                </span>
                <div className="space-y-1">
                  <h3 className="font-semibold text-base text-[#16231F]">{unit.title}</h3>
                  <p className="text-sm text-[#4A5954] leading-relaxed">{unit.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F2ECE0]/70 border border-[#E5DEC9] rounded-xl p-7 space-y-5">
          <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
            مخرجات الدورة المتوقعة
          </h2>
          <ul className="space-y-3.5">
            {course.outcomes.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-[#16231F] leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#0E3B2E] shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4 border-t border-[#E5DEC9]">
            <p className="text-xs text-[#4A5954] mb-3">دورات أخرى في الأكاديمية</p>
            <div className="flex flex-wrap gap-2">
              {state.courses
                .filter((c) => c.id !== course.id)
                .map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => navigate('course-detail', { courseSlug: other.slug })}
                    className="px-3.5 py-2 bg-white border border-[#E5DEC9] rounded-lg text-xs font-medium text-[#0E3B2E] hover:border-[#B68D40] transition-colors cursor-pointer"
                  >
                    {other.title}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
