import { CheckCircle2, CloudSun, Layers, Sprout, ArrowUpRight } from 'lucide-react';
import { CROP_RECOMMENDATIONS } from '../data/seedData';
import { pickLocalized } from '../lib/i18n';
import type { CropRecommendation, FarmerPreferences, Language, Product, Season, SoilType } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface SmartAdvicePageProps {
  language: Language;
  farmerPrefs: FarmerPreferences;
  onUpdatePrefs: (prefs: FarmerPreferences) => void;
  products: Product[];
  onTestLinkedProduct: (productId: string) => void;
  t: TranslationDictionary;
}

const SOILS: SoilType[] = ['Black', 'Red', 'Alluvial'];
const SEASONS: Season[] = ['Kharif', 'Rabi'];

const RANK_TOP_STRIPES = [
  'border-t-[3px] border-t-[#1B6E3B]',
  'border-t-[3px] border-t-[#D9822B]',
  'border-t-[3px] border-t-[#2563EB]',
];

export function SmartAdvicePage({
  language,
  farmerPrefs,
  onUpdatePrefs,
  products,
  onTestLinkedProduct,
  t,
}: SmartAdvicePageProps) {
  const exactMatches = CROP_RECOMMENDATIONS.filter(
    (rec) => rec.soil === farmerPrefs.soil && rec.season === farmerPrefs.season
  ).sort((a, b) => a.rank - b.rank);

  const secondaryMatches = CROP_RECOMMENDATIONS.filter(
    (rec) => rec.season === farmerPrefs.season && rec.soil !== farmerPrefs.soil
  );

  const top3: CropRecommendation[] = [...exactMatches, ...secondaryMatches].slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18202A]">{t.adviceTitle}</h1>
        <p className="mt-1 text-sm sm:text-base text-[#5A6577]">{t.adviceSubtitle}</p>
      </div>

      {/* Soil & Season Selector Panel */}
      <section className="bg-white rounded-xl border border-[#E3E7EE] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Soil Selector */}
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#18202A] mb-3">
              <Layers className="w-4 h-4 text-[#1B6E3B]" aria-hidden="true" />
              <span>{t.selectSoil}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SOILS.map((soil) => {
                const active = farmerPrefs.soil === soil;
                return (
                  <button
                    key={soil}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...farmerPrefs, soil })}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#FFF8EB] border-[#E6B86A] text-[#92400E] font-semibold'
                        : 'bg-[#F8FAFC] border-[#DCE1E8] text-[#18202A] hover:border-[#1B6E3B]'
                    }`}
                  >
                    <span className="text-sm leading-snug">{t.soils[soil]}</span>
                    {active && <CheckCircle2 className="w-4 h-4 shrink-0 text-[#D9822B]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Season Selector */}
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#18202A] mb-3">
              <CloudSun className="w-4 h-4 text-[#D9822B]" aria-hidden="true" />
              <span>{t.selectSeason}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {SEASONS.map((season) => {
                const active = farmerPrefs.season === season;
                return (
                  <button
                    key={season}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...farmerPrefs, season })}
                    className={`min-h-[52px] px-4 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#1B6E3B] border-[#1B6E3B] text-white font-semibold'
                        : 'bg-[#F8FAFC] border-[#DCE1E8] text-[#18202A] hover:border-[#1B6E3B]'
                    }`}
                  >
                    <span className="text-sm">{t.seasons[season]}</span>
                    {active && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Top 3 Recommendations (Pipeline Card Columns) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#18202A]">
            {t.top3Recommendations}
          </h2>
          <p className="text-xs font-medium text-[#5A6577]">
            {t.soils[farmerPrefs.soil]} · {t.seasons[farmerPrefs.season]}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          {top3.map((rec, idx) => {
            const linkedProd = rec.linkedDiseaseId
              ? products.find((p) => !p.isRecalled && p.targetDiseases.includes(rec.linkedDiseaseId!))
              : undefined;

            return (
              <article
                key={rec.id}
                className={`bg-white rounded-xl border border-[#E3E7EE] ${
                  RANK_TOP_STRIPES[idx % RANK_TOP_STRIPES.length]
                } p-5 sm:p-6 flex flex-col justify-between space-y-5`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#1B6E3B]">
                        0{idx + 1}. {t.soils[rec.soil]} · {t.seasons[rec.season]}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#18202A] mt-1">
                        {pickLocalized(rec.cropName, language)}
                      </h3>
                    </div>
                    <Sprout className="w-5 h-5 text-[#1B6E3B] shrink-0" aria-hidden="true" />
                  </div>

                  <dl className="space-y-3 pt-3 border-t border-[#EFF2F6] text-sm">
                    <div>
                      <dt className="text-xs font-medium text-[#5A6577]">{t.recommendedSeed}</dt>
                      <dd className="font-semibold text-[#18202A] mt-0.5">{rec.seedVariety}</dd>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <dt className="text-xs font-medium text-[#5A6577]">{t.seedRate}</dt>
                        <dd className="font-semibold text-[#18202A] mt-0.5 tabular-nums">
                          {pickLocalized(rec.seedRatePerAcre, language)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-[#5A6577]">{t.expectedYield}</dt>
                        <dd className="font-semibold text-[#1B6E3B] mt-0.5 tabular-nums">
                          {rec.yieldPotential}
                        </dd>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[#EFF2F6]">
                      <dt className="text-xs font-medium text-[#5A6577]">{t.matchingFertilizer}</dt>
                      <dd className="font-semibold text-[#18202A] mt-0.5">{rec.fertilizerName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-[#5A6577]">{t.fertilizerDosage}</dt>
                      <dd className="text-[#374151] mt-0.5 leading-snug">
                        {pickLocalized(rec.fertilizerDosagePerAcre, language)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-[#5A6577]">{t.applicationTime}</dt>
                      <dd className="text-[#374151] mt-0.5 leading-snug">
                        {pickLocalized(rec.applicationTiming, language)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {linkedProd && (
                  <button
                    type="button"
                    onClick={() => onTestLinkedProduct(linkedProd.id)}
                    className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#F5F7FA] hover:bg-[#ECFDF3] text-[#14532D] text-xs font-semibold flex items-center justify-between gap-2 transition-colors border border-[#DCE1E8]"
                  >
                    <span className="truncate">Verify {linkedProd.name}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
