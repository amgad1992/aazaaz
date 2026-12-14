import React, { useMemo, useState } from 'react';
import { Bookmark, Eye, EyeOff, Search } from 'lucide-react';
import { QURAN_SURAHS, TAJWEED_RULES, TajweedRuleKey } from '../../data/quranData';
import { RubElHizbOrnament } from '../../components/IslamicPatterns';
import { EmptyState } from '../../components/StateFeedback';

export function QuranPage() {
  const [selectedSurahId, setSelectedSurahId] = useState<string>(QURAN_SURAHS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showTajweed, setShowTajweed] = useState<boolean>(true);
  const [activeRuleFilter, setActiveRuleFilter] = useState<TajweedRuleKey | 'all'>('all');
  const [fontSize, setFontSize] = useState<number>(30);
  const [selectedAyahNum, setSelectedAyahNum] = useState<number>(1);
  const [bookmarkedKey, setBookmarkedKey] = useState<string>('fatiha-1');

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return QURAN_SURAHS;
    return QURAN_SURAHS.filter((s) => s.name.includes(q) || String(s.number).includes(q));
  }, [searchQuery]);

  const currentSurah =
    QURAN_SURAHS.find((s) => s.id === selectedSurahId) || QURAN_SURAHS[0];

  const activeAyah =
    currentSurah.ayahs.find((a) => a.number === selectedAyahNum) || currentSurah.ayahs[0];

  const handleSelectSurah = (id: string) => {
    setSelectedSurahId(id);
    const nextSurah = QURAN_SURAHS.find((s) => s.id === id);
    if (nextSurah && nextSurah.ayahs.length > 0) {
      setSelectedAyahNum(nextSurah.ayahs[0].number);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-sm text-[#936E2A] font-medium">
            <RubElHizbOrnament className="w-5 h-5" />
            <span>المصحف التفاعلي للتدريب</span>
          </div>
          <h1 className="font-editorial text-4xl font-bold text-[#0E3B2E]">
            القرآن الكريم وتطبيقات التجويد
          </h1>
          <p className="text-sm sm:text-base text-[#4A5954] leading-relaxed">
            استعرض السور المختارة، وفعّل تمييز أحكام التجويد بالرمز واللون، واضغط على أي آية
            لمطالعة التفسير الميسر ومواضع الأحكام قبل حصتك المباشرة.
          </p>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowTajweed((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              showTajweed
                ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                : 'bg-white text-[#16231F] border-[#E5DEC9]'
            }`}
          >
            {showTajweed ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>{showTajweed ? 'إخفاء ألوان التجويد' : 'إظهار ألوان التجويد'}</span>
          </button>

          <div className="flex items-center gap-3 bg-white border border-[#E5DEC9] rounded-lg px-4 py-2">
            <label htmlFor="quran-font-size" className="text-xs font-medium text-[#4A5954] whitespace-nowrap">
              حجم الخط: <span className="tabular-nums text-[#0E3B2E] font-semibold">{fontSize}px</span>
            </label>
            <input
              id="quran-font-size"
              type="range"
              min={22}
              max={40}
              step={2}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-24 accent-[#0E3B2E] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Main Two-Zone Interactive Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Mushaf Stage (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Surah Selector Row */}
          <div className="bg-white border border-[#E5DEC9] rounded-xl p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#4A5954] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="ابحث عن سورة"
                placeholder="ابحث باسم السورة (مثال: الفاتحة، الإخلاص...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-2.5 text-sm bg-[#FAF7F0] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#0E3B2E]"
              />
            </div>

            {filteredSurahs.length === 0 ? (
              <EmptyState
                title="لم يتم العثور على سورة مطابقة"
                description="جرّب كتابة اسم سورة أخرى من السور المتاحة في نسخة التدريب."
                actionLabel="إظهار كل السور"
                onAction={() => setSearchQuery('')}
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {filteredSurahs.map((surah) => (
                  <button
                    key={surah.id}
                    type="button"
                    onClick={() => handleSelectSurah(surah.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      surah.id === currentSurah.id
                        ? 'bg-[#0E3B2E] text-[#FAF7F0] border-[#0E3B2E]'
                        : 'bg-[#FAF7F0] text-[#16231F] border-[#E5DEC9] hover:border-[#B68D40]'
                    }`}
                  >
                    {surah.number}. {surah.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Illuminated Mushaf Sheet */}
          <div className="bg-white border border-[#B68D40]/45 rounded-2xl p-6 sm:p-10 space-y-6">
            <div className="border-b border-[#E5DEC9] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-3xl font-bold text-[#0E3B2E]">
                  {currentSurah.name}
                </h2>
                <p className="text-xs text-[#4A5954] mt-1 tabular-nums">
                  {currentSurah.revelationType} · {currentSurah.ayahCount} آيات
                </p>
              </div>
              <p className="text-xs text-[#936E2A] max-w-sm leading-relaxed">
                {currentSurah.summary}
              </p>
            </div>

            {currentSurah.bismillah && (
              <p className="font-quran-text text-2xl sm:text-3xl text-center text-[#0E3B2E] py-2">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
            )}

            <div className="space-y-4">
              {currentSurah.ayahs.map((ayah) => {
                const isSelected = activeAyah.number === ayah.number;
                const isBookmarked = bookmarkedKey === `${currentSurah.id}-${ayah.number}`;
                return (
                  <div
                    key={ayah.number}
                    className={`p-4 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-[#FAF7F0] border-[#B68D40]'
                        : 'bg-white border-transparent hover:border-[#E5DEC9]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedAyahNum(ayah.number)}
                        className="text-right flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0E3B2E] rounded"
                      >
                        <p
                          className="font-quran-text text-[#16231F] leading-[2.3]"
                          style={{ fontSize: `${fontSize}px` }}
                        >
                          {ayah.segments.map((seg, i) => {
                            const ruleInfo = seg.rule ? TAJWEED_RULES[seg.rule] : null;
                            const highlight =
                              showTajweed &&
                              ruleInfo &&
                              (activeRuleFilter === 'all' || activeRuleFilter === seg.rule);
                            return (
                              <span
                                key={i}
                                title={seg.hint || undefined}
                                className={highlight && ruleInfo ? ruleInfo.colorClass : undefined}
                              >
                                {seg.text}
                              </span>
                            );
                          })}
                          <span className="inline-block mx-2 text-[#936E2A] text-xl tabular-nums">
                            ﴿{ayah.number}﴾
                          </span>
                        </p>
                      </button>

                      <button
                        type="button"
                        aria-label={`حفظ موضع الآية ${ayah.number}`}
                        onClick={() => setBookmarkedKey(`${currentSurah.id}-${ayah.number}`)}
                        className={`p-2 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                          isBookmarked
                            ? 'bg-[#0E3B2E] text-[#D4B46A] border-[#0E3B2E]'
                            : 'bg-white text-[#4A5954] border-[#E5DEC9] hover:text-[#0E3B2E]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Control & Concept Deck (4 cols) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Active Ayah Tafsir & Rules */}
          <div className="bg-white border border-[#E5DEC9] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#936E2A] font-medium">
              <span>بيان الآية المختارة</span>
              <span className="tabular-nums">آية رقم {activeAyah.number}</span>
            </div>
            <h3 className="font-editorial text-xl font-bold text-[#0E3B2E]">
              التفسير الميسر ومواضع الأحكام
            </h3>
            <p className="text-sm text-[#4A5954] leading-relaxed">{activeAyah.tafsir}</p>

            <div className="pt-3 border-t border-[#E5DEC9] space-y-2.5">
              <p className="text-xs font-semibold text-[#16231F]">الأحكام المستخرجة في الآية:</p>
              {activeAyah.segments.some((s) => s.rule) ? (
                <ul className="space-y-2">
                  {activeAyah.segments
                    .filter((s) => s.rule)
                    .map((seg, idx) => {
                      const info = TAJWEED_RULES[seg.rule!];
                      return (
                        <li
                          key={idx}
                          className={`p-3 rounded-lg border text-xs space-y-1 ${info.badgeBgClass}`}
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span>
                              [{info.symbol}] {info.label}
                            </span>
                            <span className="font-quran-text text-base">{seg.text}</span>
                          </div>
                          {seg.hint && <p className="opacity-90">{seg.hint}</p>}
                        </li>
                      );
                    })}
                </ul>
              ) : (
                <p className="text-xs text-[#4A5954]">
                  تُقرأ الآية بالتفخيم والترقيق الطبيعيين ومراعاة المدود الأصلية.
                </p>
              )}
            </div>
          </div>

          {/* Dual-Coded Tajweed Legend */}
          <div className="bg-[#F2ECE0]/70 border border-[#E5DEC9] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-[#0E3B2E]">
                دليل أحكام التجويد
              </h3>
              {activeRuleFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setActiveRuleFilter('all')}
                  className="text-xs text-[#0E3B2E] underline cursor-pointer"
                >
                  عرض الكل
                </button>
              )}
            </div>
            <p className="text-xs text-[#4A5954] leading-relaxed">
              اضغط على أي حكم لتركيز تمييزه داخل النص القرآني:
            </p>
            <div className="space-y-2">
              {Object.values(TAJWEED_RULES).map((rule) => {
                const isSelected = activeRuleFilter === rule.key;
                return (
                  <button
                    key={rule.key}
                    type="button"
                    onClick={() =>
                      setActiveRuleFilter(isSelected ? 'all' : rule.key)
                    }
                    className={`w-full text-right p-3 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#0E3B2E]'
                        : 'bg-white/70 border-[#E5DEC9] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold mb-1">
                      <span className="text-[#16231F]">
                        رمز ({rule.symbol}) · {rule.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded border text-[11px] ${rule.badgeBgClass}`}>
                        {isSelected ? 'مُفعّل' : 'تمييز'}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5954] leading-relaxed">{rule.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
