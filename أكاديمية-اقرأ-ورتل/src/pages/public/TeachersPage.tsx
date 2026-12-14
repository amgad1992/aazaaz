import React, { useState } from 'react';
import { Award, Calendar } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { EmptyState } from '../../components/StateFeedback';

export function TeachersPage() {
  const { state, navigate } = useAcademy();
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('الكل');

  const activeTeachers = state.teachers.filter((t) => t.status === 'active');
  const specialties = ['الكل', 'نور البيان', 'تحفة الأطفال', 'تصحيح التجويد'];

  const filtered =
    selectedSpecialty === 'الكل'
      ? activeTeachers
      : activeTeachers.filter((t) => t.specialties.includes(selectedSpecialty));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-sm font-medium text-[#936E2A]">الهيئة التعليمية</p>
          <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">
            المعلمون المجازون في الأكاديمية
          </h1>
          <p className="text-sm sm:text-base text-[#4A5954] leading-relaxed">
            تختار إدارة الأكاديمية معلمين متقنين لتلاوة القرآن الكريم وإجازة المتون، وتتولى
            مراجعة طلبات انضمام المعلمين الجدد قبل تفعيل حساباتهم وظهورها للطلبة.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('teacher-apply')}
          className="px-5 py-2.5 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
        >
          تقديم طلب انضمام معلم
        </button>
      </div>

      {/* Specialty Filter */}
      <div
        role="tablist"
        aria-label="تصفية المعلمين حسب المسار"
        className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F2ECE0] border border-[#E5DEC9] rounded-xl"
      >
        {specialties.map((sp) => (
          <button
            key={sp}
            role="tab"
            aria-selected={selectedSpecialty === sp}
            type="button"
            onClick={() => setSelectedSpecialty(sp)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              selectedSpecialty === sp
                ? 'bg-[#0E3B2E] text-[#FAF7F0]'
                : 'text-[#4A5954] hover:text-[#0E3B2E]'
            }`}
          >
            {sp}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={
            activeTeachers.length === 0
              ? 'لا يوجد معلمون معتمدون بعد'
              : 'لا يوجد معلمون مطابقون لهذا المسار'
          }
          description={
            activeTeachers.length === 0
              ? 'تظهر هنا ملفات المعلمين فور تقديم طلباتهم ومراجعتها واعتمادها من إدارة الأكاديمية.'
              : 'يمكنك عرض جميع المعلمين أو التقديم للانضمام إلى كادر التدريس.'
          }
          actionLabel={activeTeachers.length === 0 ? 'تقديم طلب انضمام معلم' : 'عرض جميع المعلمين'}
          onAction={() =>
            activeTeachers.length === 0
              ? navigate('teacher-apply')
              : setSelectedSpecialty('الكل')
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((teacher) => (
            <article
              key={teacher.id}
              className="bg-white border border-[#E5DEC9] rounded-xl p-7 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#4A5954]">
                  <span>{teacher.specialties.join(' / ')}</span>
                  <span className="tabular-nums">خبرة {teacher.experienceYears} سنوات</span>
                </div>

                <div>
                  <h2 className="font-editorial text-2xl font-bold text-[#0E3B2E]">
                    {teacher.name}
                  </h2>
                  <p className="text-xs text-[#936E2A] mt-1">{teacher.title}</p>
                </div>

                <p className="text-sm text-[#4A5954] leading-relaxed">{teacher.bio}</p>

                <div className="pt-4 border-t border-[#E5DEC9] space-y-2.5 text-xs text-[#16231F]">
                  <div className="flex items-start gap-2">
                    <Award className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{teacher.ijazah}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-[#0E3B2E] shrink-0 mt-0.5" />
                    <span>الأيام المتاحة: {teacher.availableDays.join('، ')}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('student-apply')}
                className="w-full py-2.5 px-4 bg-[#FAF7F0] border border-[#E5DEC9] text-[#0E3B2E] text-sm font-medium rounded-lg hover:bg-[#0E3B2E] hover:text-[#FAF7F0] transition-colors cursor-pointer"
              >
                التسجيل وطلب التسكين مع معلم
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
