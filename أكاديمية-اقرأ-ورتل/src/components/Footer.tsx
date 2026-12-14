import React from 'react';
import { useAcademy } from '../context/AcademyContext';
import { PageRoute } from '../types/academy';
import { RubElHizbOrnament } from './IslamicPatterns';

export function Footer() {
  const { navigate, state } = useAcademy();

  const go = (route: PageRoute, e: React.MouseEvent) => {
    e.preventDefault();
    navigate(route);
  };

  return (
    <footer className="bg-[#08241C] text-[#FAF7F0] border-t border-[#145340]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <RubElHizbOrnament className="w-7 h-7 text-[#D4B46A] shrink-0" />
              <span className="font-editorial text-2xl font-bold text-[#FAF7F0]">
                {state.settings.academyName}
              </span>
            </div>
            <p className="text-sm text-[#FAF7F0]/75 leading-relaxed">
              {state.settings.tagline}
            </p>
            <p className="text-xs text-[#D4B46A]/90 leading-relaxed">
              منهج القبول عبر مراجعة الإدارة · لا توجد مدفوعات إلكترونية في المرحلة الحالية
            </p>
          </div>

          {/* Public Pages */}
          <div>
            <h3 className="text-sm font-semibold text-[#D4B46A] mb-4">الأكاديمية</h3>
            <ul className="space-y-2.5 text-sm text-[#FAF7F0]/80">
              <li>
                <a href="?page=home" onClick={(e) => go('home', e)} className="hover:text-white transition-colors">
                  الرئيسية
                </a>
              </li>
              <li>
                <a href="?page=about" onClick={(e) => go('about', e)} className="hover:text-white transition-colors">
                  من نحن
                </a>
              </li>
              <li>
                <a href="?page=courses" onClick={(e) => go('courses', e)} className="hover:text-white transition-colors">
                  الدورات التعليمية
                </a>
              </li>
              <li>
                <a href="?page=teachers" onClick={(e) => go('teachers', e)} className="hover:text-white transition-colors">
                  المعلمون
                </a>
              </li>
              <li>
                <a href="?page=quran" onClick={(e) => go('quran', e)} className="hover:text-white transition-colors">
                  القرآن الكريم
                </a>
              </li>
              <li>
                <a href="?page=contact" onClick={(e) => go('contact', e)} className="hover:text-white transition-colors">
                  تواصل معنا
                </a>
              </li>
            </ul>
          </div>

          {/* Admission & Accounts */}
          <div>
            <h3 className="text-sm font-semibold text-[#D4B46A] mb-4">الالتحاق والحسابات</h3>
            <ul className="space-y-2.5 text-sm text-[#FAF7F0]/80">
              <li>
                <a href="?page=student-apply" onClick={(e) => go('student-apply', e)} className="hover:text-white transition-colors">
                  تسجيل طالب وتقديم طلب
                </a>
              </li>
              <li>
                <a href="?page=teacher-apply" onClick={(e) => go('teacher-apply', e)} className="hover:text-white transition-colors">
                  تقديم طلب انضمام معلم
                </a>
              </li>
              <li>
                <a href="?page=register" onClick={(e) => go('register', e)} className="hover:text-white transition-colors">
                  إنشاء حساب جديد
                </a>
              </li>
              <li>
                <a href="?page=login" onClick={(e) => go('login', e)} className="hover:text-white transition-colors">
                  تسجيل الدخول وبوابات المنصة
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h3 className="text-sm font-semibold text-[#D4B46A] mb-4">بيانات التواصل</h3>
            <div className="space-y-2.5 text-sm text-[#FAF7F0]/80">
              <p>{state.settings.contactEmail}</p>
              <p dir="ltr" className="text-right tabular-nums">
                {state.settings.contactPhone}
              </p>
              <p className="text-xs text-[#FAF7F0]/65 leading-relaxed">
                {state.settings.workingHours}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#145340] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF7F0]/65">
          <p>© {new Date().getFullYear()} {state.settings.academyName}. جميع الحقوق محفوظة.</p>
          <p>منصة تعليم القرآن الكريم وعلوم التجويد · مراجعة إدارية واعتماد مباشر</p>
        </div>
      </div>
    </footer>
  );
}
