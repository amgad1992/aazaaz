import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { PageRoute } from '../types/academy';

export function Header() {
  const { currentRoute, navigate, state } = useAcademy();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: PageRoute; label: string }[] = [
    { route: 'home', label: 'الرئيسية' },
    { route: 'courses', label: 'الدورات' },
    { route: 'teachers', label: 'المعلمون' },
    { route: 'quran', label: 'القرآن الكريم' },
    { route: 'about', label: 'من نحن' },
  ];

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    navigate(route);
  };

  const getPrimaryAction = (): { label: string; route: PageRoute } => {
    if (state.auth.role === 'student') return { label: 'بوابة الطالب', route: 'student-portal' };
    if (state.auth.role === 'teacher') return { label: 'بوابة المعلم', route: 'teacher-portal' };
    if (state.auth.role === 'admin') return { label: 'لوحة الإدارة', route: 'admin-portal' };
    return { label: 'تسجيل الدخول', route: 'login' };
  };

  const primaryAction = getPrimaryAction();

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-sm border-b border-[#E5DEC9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="?page=home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="font-editorial text-2xl font-bold text-[#0E3B2E] whitespace-nowrap shrink-0 tracking-normal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E3B2E] rounded"
        >
          أكاديمية اقرأ ورتل
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive =
              currentRoute === item.route ||
              (item.route === 'courses' && currentRoute === 'course-detail');
            return (
              <a
                key={item.route}
                href={`?page=${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'text-[#0E3B2E] border-[#B68D40]'
                    : 'text-[#4A5954] border-transparent hover:text-[#0E3B2E] hover:border-[#E5DEC9]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(primaryAction.route)}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg hover:bg-[#145340] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3B2E]"
          >
            {primaryAction.label}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E5DEC9] text-[#0E3B2E] bg-white hover:bg-[#F2ECE0] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FAF7F0] border-b border-[#E5DEC9] px-4 py-4 space-y-2">
          <nav aria-label="قائمة الهاتف" className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <a
                key={item.route}
                href={`?page=${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                  currentRoute === item.route
                    ? 'bg-[#0E3B2E] text-[#FAF7F0]'
                    : 'text-[#16231F] hover:bg-[#F2ECE0]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="?page=contact"
              onClick={(e) => {
                e.preventDefault();
                handleNav('contact');
              }}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#16231F] hover:bg-[#F2ECE0]"
            >
              تواصل معنا
            </a>
            <a
              href="?page=student-apply"
              onClick={(e) => {
                e.preventDefault();
                handleNav('student-apply');
              }}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#16231F] hover:bg-[#F2ECE0]"
            >
              تسجيل طالب جديد
            </a>
            <a
              href="?page=teacher-apply"
              onClick={(e) => {
                e.preventDefault();
                handleNav('teacher-apply');
              }}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#16231F] hover:bg-[#F2ECE0]"
            >
              تقديم طلب انضمام معلم
            </a>
          </nav>

          <div className="pt-3 border-t border-[#E5DEC9] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNav(primaryAction.route)}
              className="w-full py-2.5 px-4 bg-[#0E3B2E] text-[#FAF7F0] text-sm font-medium rounded-lg cursor-pointer"
            >
              {primaryAction.label}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
