import { useEffect, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { DISEASES_DATA } from '../data/seedData';
import { DiseaseImage } from '../components/DiseaseImage';
import { pickLocalized } from '../lib/i18n';
import type { Language, Product } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface DiseaseLibraryPageProps {
  language: Language;
  products: Product[];
  highlightedDiseaseId?: string | null;
  onVerifyProduct: (productId: string) => void;
  t: TranslationDictionary;
}

export function DiseaseLibraryPage({
  language,
  products,
  highlightedDiseaseId,
  onVerifyProduct,
  t,
}: DiseaseLibraryPageProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (highlightedDiseaseId) {
      const el = document.getElementById(`disease-card-${highlightedDiseaseId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [highlightedDiseaseId]);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = DISEASES_DATA.filter((d) => {
    if (!normalizedQuery) return true;
    const haystack = [
      d.name.en,
      d.name.hi,
      d.name.mr,
      d.cropsAffected.en,
      d.cropsAffected.hi,
      d.cropsAffected.mr,
      d.symptoms.en,
      d.symptoms.hi,
      d.symptoms.mr,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18202A]">{t.diseaseTitle}</h1>
          <p className="mt-1 text-sm sm:text-base text-[#5A6577]">{t.diseaseSubtitle}</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchDiseasesPlaceholder}
            aria-label={t.searchDiseasesPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white border border-[#DCE1E8] text-sm text-[#18202A] placeholder:text-[#8B95A5] focus:outline-none focus:ring-2 focus:ring-[#1B6E3B]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E3E7EE] p-10 text-center text-sm text-[#5A6577]">
          {t.noDiseasesFound}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((disease) => {
            const matchingProducts = products.filter((p) => p.targetDiseases.includes(disease.id));
            const isHighlighted = highlightedDiseaseId === disease.id;

            return (
              <article
                key={disease.id}
                id={`disease-card-${disease.id}`}
                className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                  isHighlighted
                    ? 'border-[#1B6E3B] ring-2 ring-[#1B6E3B]/25'
                    : 'border-[#E3E7EE] hover:shadow-md'
                }`}
              >
                <div>
                  <div className="relative">
                    <DiseaseImage
                      imagePath={disease.imagePath}
                      alt={pickLocalized(disease.name, language)}
                      className="w-full h-48"
                    />
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-white/95 text-[#18202A] text-[11px] font-bold shadow-xs">
                      {disease.severity} Risk
                    </span>
                  </div>

                  <div className="p-5 space-y-3.5">
                    <div>
                      <p className="text-xs font-medium text-[#5A6577]">
                        {pickLocalized(disease.cropsAffected, language)}
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#18202A] mt-0.5">
                        {pickLocalized(disease.name, language)}
                      </h2>
                    </div>

                    <p className="text-sm text-[#374151] leading-relaxed">
                      {pickLocalized(disease.description, language)}
                    </p>

                    <div className="pt-3 border-t border-[#EFF2F6] space-y-2.5 text-xs sm:text-sm">
                      <div>
                        <span className="font-semibold text-[#18202A]">{t.symptomsLabel}: </span>
                        <span className="text-[#5A6577]">{pickLocalized(disease.symptoms, language)}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#18202A]">{t.treatmentLabel}: </span>
                        <span className="text-[#5A6577]">
                          {pickLocalized(disease.preventionAndTreatment, language)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {matchingProducts.length > 0 && (
                  <div className="px-5 pb-5 pt-3 border-t border-[#EFF2F6] bg-[#F9FAFB] space-y-2">
                    <p className="text-xs font-semibold text-[#5A6577]">{t.recommendedProductsLabel}</p>
                    <div className="space-y-1.5">
                      {matchingProducts.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => onVerifyProduct(prod.id)}
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF3] border border-[#DCE1E8] text-left text-xs font-semibold text-[#14532D] flex items-center justify-between gap-2 transition-colors"
                        >
                          <span className="truncate">{prod.name}</span>
                          <ShieldCheck className="w-4 h-4 shrink-0 text-[#1B6E3B]" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
