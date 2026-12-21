import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  BarChart2,
  CalendarClock,
  FileDown,
  Leaf,
  MapPin,
  Moon,
  PiggyBank,
  Sun,
  Trees,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  ApplianceItem,
  DEFAULT_APPLIANCES,
  DEFAULT_ELECTRICITY_TARIFF,
  EquipmentTier,
  HOUSEHOLD_PRESETS,
  REGIONS,
  RegionKey,
  SOLAR_PACKAGES,
  SolarSizeKey,
} from './data/solarData';
import {
  calculateApplianceSummary,
  calculateSolarROI,
  formatBaht,
  formatNumber,
  formatPaybackText,
} from './utils/solarCalculator';
import { PackageComparison } from './components/PackageComparison';
import { ApplianceCalculator } from './components/ApplianceCalculator';
import { SolarCharts } from './components/SolarCharts';
import { PdfReportModal } from './components/PdfReportModal';
import { DeveloperProfile } from './components/DeveloperProfile';
import { VisitorHistoryModal } from './components/VisitorHistoryModal';
import { VisitorStatsSection } from './components/VisitorStatsSection';
import {
  DailyStatsPoint,
  fetchLast7DaysStats,
  fetchSiteStats,
  recordPageVisitOnce,
  SiteStatsRecord,
} from './lib/visitTracker';

const STORAGE_THEME_KEY = 'suriyasolar-theme';

function getTierDefaultPrices(tier: EquipmentTier): Record<SolarSizeKey, number> {
  return {
    '3kw': tier === 'standard' ? SOLAR_PACKAGES['3kw'].basePriceStandard : SOLAR_PACKAGES['3kw'].basePricePremium,
    '5kw': tier === 'standard' ? SOLAR_PACKAGES['5kw'].basePriceStandard : SOLAR_PACKAGES['5kw'].basePricePremium,
    '10kw': tier === 'standard' ? SOLAR_PACKAGES['10kw'].basePriceStandard : SOLAR_PACKAGES['10kw'].basePricePremium,
  };
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore storage errors
    }
    return false;
  });

  const [selectedSize, setSelectedSize] = useState<SolarSizeKey>('5kw');
  const [equipmentTier, setEquipmentTier] = useState<EquipmentTier>('standard');
  const [regionKey, setRegionKey] = useState<RegionKey>('central');
  const [tariffRate, setTariffRate] = useState<number>(DEFAULT_ELECTRICITY_TARIFF);
  const [applySubsidy, setApplySubsidy] = useState<boolean>(true);
  const [includeExportFeedIn, setIncludeExportFeedIn] = useState<boolean>(true);
  const [customPrices, setCustomPrices] = useState<Record<SolarSizeKey, number>>(() =>
    getTierDefaultPrices('standard')
  );
  const [appliances, setAppliances] = useState<ApplianceItem[]>(DEFAULT_APPLIANCES);
  const [loanAnnualRatePct, setLoanAnnualRatePct] = useState<number>(2.5);
  const [loanYears, setLoanYears] = useState<number>(7);
  const [pdfOpen, setPdfOpen] = useState<boolean>(false);
  const [visitStats, setVisitStats] = useState<SiteStatsRecord | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStatsPoint[]>([]);
  const [visitorLoading, setVisitorLoading] = useState<boolean>(true);
  const [visitorError, setVisitorError] = useState<string>('');
  const [visitHistoryOpen, setVisitHistoryOpen] = useState<boolean>(false);

  const refreshVisitorStats = useCallback(async () => {
    setVisitorLoading(true);
    setVisitorError('');
    try {
      const [overview, last7] = await Promise.all([
        fetchSiteStats(),
        fetchLast7DaysStats(),
      ]);
      if (overview) setVisitStats(overview);
      setDailyStats(last7);
    } catch {
      setVisitorError('ไม่สามารถดึงข้อมูลสถิติผู้เข้าชมจาก Firebase ได้ชั่วคราว กรุณาลองกดรีเฟรชอีกครั้ง');
    } finally {
      setVisitorLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initVisitors = async () => {
      setVisitorLoading(true);
      try {
        const recorded = await recordPageVisitOnce('5kw', 'central');
        const last7 = await fetchLast7DaysStats();
        if (!active) return;
        if (recorded) setVisitStats(recorded);
        setDailyStats(last7);
      } catch {
        if (active) {
          setVisitorError('ไม่สามารถเชื่อมต่อข้อมูลผู้เข้าชมจาก Firebase ได้ชั่วคราว');
        }
      } finally {
        if (active) setVisitorLoading(false);
      }
    };
    void initVisitors();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const activeRegion = useMemo(
    () => REGIONS.find((r) => r.key === regionKey) || REGIONS[0],
    [regionKey]
  );

  const applianceSummary = useMemo(
    () => calculateApplianceSummary(appliances, tariffRate),
    [appliances, tariffRate]
  );

  const allResults = useMemo(() => {
    const keys: SolarSizeKey[] = ['3kw', '5kw', '10kw'];
    const map = {} as Record<SolarSizeKey, ReturnType<typeof calculateSolarROI>>;
    for (const key of keys) {
      map[key] = calculateSolarROI({
        pkg: SOLAR_PACKAGES[key],
        region: activeRegion,
        tariffRate,
        appliances: applianceSummary,
        installPrice: customPrices[key],
        applySubsidy,
        includeExportFeedIn,
        loanAnnualRatePct,
        loanYears,
      });
    }
    return map;
  }, [
    activeRegion,
    tariffRate,
    applianceSummary,
    customPrices,
    applySubsidy,
    includeExportFeedIn,
    loanAnnualRatePct,
    loanYears,
  ]);

  const activeResult = allResults[selectedSize];

  const handleChangeTier = (tier: EquipmentTier) => {
    setEquipmentTier(tier);
    setCustomPrices(getTierDefaultPrices(tier));
  };

  const handleUpdatePrice = (size: SolarSizeKey, price: number) => {
    setCustomPrices((prev) => ({ ...prev, [size]: price }));
  };

  const handleResetPrices = () => {
    setCustomPrices(getTierDefaultPrices(equipmentTier));
  };

  const handleUpdateAppliance = (
    id: string,
    patch: Partial<Pick<ApplianceItem, 'qty' | 'dayHours' | 'nightHours'>>
  ) => {
    setAppliances((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleApplyPreset = (presetId: string, recommendedSize: SolarSizeKey) => {
    const preset = HOUSEHOLD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setAppliances((prev) =>
      prev.map((item) => {
        const conf = preset.items[item.id];
        if (!conf) return item.isCustom ? { ...item, qty: 0 } : item;
        return { ...item, ...conf };
      })
    );
    setSelectedSize(recommendedSize);
  };

  const handleAddCustomAppliance = (item: Omit<ApplianceItem, 'id' | 'isCustom'>) => {
    const id = `custom-${Date.now()}`;
    setAppliances((prev) => [{ ...item, id, isCustom: true }, ...prev]);
  };

  const handleRemoveCustomAppliance = (id: string) => {
    setAppliances((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetZero = () => {
    setAppliances((prev) => prev.map((item) => ({ ...item, qty: 0 })));
  };

  return (
    <div className="min-h-screen bg-[#f3f9f8] text-[#0a2024] transition-colors dark:bg-[#061215] dark:text-[#ebf7f6]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-white/90 backdrop-blur-md no-print dark:border-slate-800/80 dark:bg-[#071519]/90">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            <svg
              className="h-7 w-7 text-teal-600 dark:text-teal-400"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="9" fill="currentColor" fillOpacity="0.14" />
              <circle cx="16" cy="14" r="5" fill="currentColor" />
              <path
                d="M7 22h18l-2.2-4.5H9.2L7 22Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M16 5v2M9.6 7.6l1.4 1.4M22.4 7.6L21 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            SuriyaSolar
          </a>

          {/* Zone 2: 5 Single-line Navigation Links */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
            <a
              href="#packages"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-teal-700 dark:hover:text-teal-300"
            >
              แพ็กเกจ
            </a>
            <a
              href="#appliances"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-teal-700 dark:hover:text-teal-300"
            >
              เครื่องใช้ไฟฟ้า
            </a>
            <a
              href="#charts"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-teal-700 dark:hover:text-teal-300"
            >
              กราฟ ROI
            </a>
            <a
              href="#financing"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-teal-700 dark:hover:text-teal-300"
            >
              สินเชื่อ
            </a>
            <a
              href="#developer"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-teal-700 dark:hover:text-teal-300"
            >
              ผู้พัฒนา
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <button
            type="button"
            onClick={() => setPdfOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <FileDown className="h-4 w-4" />
            ส่งออก PDF
          </button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl space-y-16 px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-8 no-print">
        {/* Hero Split + Instant Workspace Utility Bar */}
        <section className="space-y-6">
          {/* Quick workspace bar (Light/Dark switch + live context) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              โครงการโซลาร์ภาคประชาชน
            </p>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0d2024]">
              <button
                type="button"
                onClick={() => setIsDark(false)}
                className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  !isDark
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Sun className="h-4 w-4" />
                โหมดสว่าง
              </button>
              <button
                type="button"
                onClick={() => setIsDark(true)}
                className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isDark
                    ? 'bg-teal-500 text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Moon className="h-4 w-4" />
                โหมดมืด
              </button>
            </div>
          </div>

          {/* 2-Column Balanced Hero Split */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Left Focal Control Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6 dark:border-slate-800 dark:bg-[#0d2024]">
              <div className="space-y-4">
                <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] dark:text-white">
                  คำนวณความคุ้มค่าโซลาร์เซลล์บ้านคุณ รู้ผลคืนทุนทันที
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  ประเมินขนาดติดตั้ง 3 kW, 5 kW หรือ 10 kW คำนวณจากเครื่องใช้ไฟฟ้าจริงในบ้าน พร้อมหักเงินอุดหนุนภาครัฐ 75,000 บาท และส่งออกรายงาน PDF ได้ในคลิกเดียว
                </p>
              </div>

              {/* Quick Interactive Controls */}
              <div className="mt-7 space-y-5">
                <div>
                  <span className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
                    เลือกขนาดกำลังผลิตที่ต้องการคำนวณ
                  </span>
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-950/60">
                    {(['3kw', '5kw', '10kw'] as SolarSizeKey[]).map((key) => {
                      const active = selectedSize === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedSize(key)}
                          className={`min-h-12 whitespace-nowrap rounded-xl px-3 py-2 text-base font-bold transition-all ${
                            active
                              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-sm dark:from-teal-400 dark:to-cyan-400 dark:text-slate-950'
                              : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-900'
                          }`}
                        >
                          {SOLAR_PACKAGES[key].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="region-select"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300"
                    >
                      <MapPin className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                      ภูมิภาคที่ติดตั้ง
                    </label>
                    <select
                      id="region-select"
                      value={regionKey}
                      onChange={(e) => setRegionKey(e.target.value as RegionKey)}
                      className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {REGIONS.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.name} ({r.peakSunHours} ชม.)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tariff-input"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300"
                    >
                      <Zap className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      ค่าไฟเฉลี่ย (บาท/หน่วย)
                    </label>
                    <input
                      id="tariff-input"
                      type="number"
                      min={2.5}
                      max={8}
                      step={0.05}
                      value={tariffRate}
                      onChange={(e) =>
                        setTariffRate(Math.max(2.5, Math.min(8, Number(e.target.value) || 4.18)))
                      }
                      className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href="#appliances"
                    className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                  >
                    เลือกเครื่องใช้ไฟฟ้าในบ้าน
                  </a>
                  <button
                    type="button"
                    onClick={() => setPdfOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <FileDown className="h-4 w-4" />
                    ดูตัวอย่างรายงาน PDF
                  </button>
                </div>
              </div>
            </div>

            {/* Right Architectural Visual Anchor */}
            <div className="relative min-h-[300px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 lg:col-span-6 dark:border-slate-800">
              <img
                src="/src/assets/images/hero_thai_solar_home_1797735218840.jpg"
                alt="บ้านเดี่ยวสมัยใหม่ในประเทศไทยติดตั้งแผงโซลาร์รูฟท็อป"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                <p className="text-sm font-medium text-teal-300">
                  สรุปผลชุดที่เลือก · {activeResult.packageInfo.label} ({activeResult.packageInfo.panelsStandard} แผง)
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                  ประหยัดเฉลี่ย ฿{formatBaht(activeResult.avgMonthlyTotalBenefit)} ต่อเดือน
                </p>
                <p className="mt-1.5 text-sm text-slate-200">
                  {activeRegion.name} · {activeRegion.note} · ลดค่าไฟลงราว {Math.round(activeResult.billReductionPct)}%
                </p>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Instant KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                <Wallet className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                ประหยัดค่าไฟ + ขายไฟคืน
              </div>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-teal-700 dark:text-teal-300">
                ฿{formatBaht(activeResult.avgMonthlyTotalBenefit)}
                <span className="ml-1 font-sans text-sm font-normal text-slate-500 dark:text-slate-400">
                  / เดือน
                </span>
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                ลดลง {Math.round(activeResult.billReductionPct)}% จาก ฿{formatBaht(applianceSummary.monthlyBillBeforeSolar)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                <CalendarClock className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                ระยะเวลาคืนทุน (ROI)
              </div>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
                {formatPaybackText(activeResult.paybackYearsWithSubsidy)}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                เทียบราคาเต็ม: {formatPaybackText(activeResult.paybackYearsNoSubsidy)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                <Banknote className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                เงินลงทุนสุทธิ (หักรัฐ)
              </div>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                ฿{formatBaht(activeResult.netCost)}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {activeResult.subsidyApplied > 0
                  ? `ลดแล้ว ฿${formatBaht(activeResult.subsidyApplied)} จาก ฿${formatBaht(activeResult.installPrice)}`
                  : `ราคาเต็ม ฿${formatBaht(activeResult.installPrice)}`}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                <PiggyBank className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                กำไรสุทธิสะสม 25 ปี
              </div>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                ฿{formatBaht(activeResult.roi25YearNetWithSubsidy)}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                หักค่าล้างแผงและอินเวอร์เตอร์ปี 12 แล้ว
              </p>
            </div>
          </div>
        </section>

        {/* 01. Package Comparison */}
        <PackageComparison
          selectedSize={selectedSize}
          equipmentTier={equipmentTier}
          applySubsidy={applySubsidy}
          includeExportFeedIn={includeExportFeedIn}
          customPriceOverride={customPrices}
          allResults={allResults}
          onSelectSize={setSelectedSize}
          onChangeTier={handleChangeTier}
          onToggleSubsidy={setApplySubsidy}
          onToggleExport={setIncludeExportFeedIn}
          onUpdatePrice={handleUpdatePrice}
          onResetPrices={handleResetPrices}
        />

        {/* 02. Home Appliance Power Calculator */}
        <ApplianceCalculator
          appliances={appliances}
          summary={applianceSummary}
          tariffRate={tariffRate}
          onUpdateAppliance={handleUpdateAppliance}
          onApplyPreset={handleApplyPreset}
          onAddCustomAppliance={handleAddCustomAppliance}
          onRemoveCustomAppliance={handleRemoveCustomAppliance}
          onResetZero={handleResetZero}
        />

        {/* 03. ROI & Savings Charts */}
        <SolarCharts result={activeResult} isDark={isDark} />

        {/* 04. Financing, Eligibility & Environmental Impact */}
        <section id="financing" className="scroll-mt-24 space-y-6">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
              04. สินเชื่อดอกเบี้ยต่ำ สิทธิประโยชน์ และสิ่งแวดล้อม
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
              วางแผนผ่อนชำระให้ค่าไฟที่ประหยัดได้ครอบคลุมค่างวด
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Loan Calculator */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0d2024]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                จำลองสินเชื่อโซลาร์บ้าน (ออมสิน / ธ.ก.ส. / ธอส.)
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                คำนวณจากยอดลงทุนสุทธิชุด {activeResult.packageInfo.label}:{' '}
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  ฿{formatBaht(activeResult.netCost)}
                </span>
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-300">อัตราดอกเบี้ยต่อปี</span>
                    <span className="font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-300">
                      {loanAnnualRatePct.toFixed(2)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={0.25}
                    value={loanAnnualRatePct}
                    onChange={(e) => setLoanAnnualRatePct(Number(e.target.value))}
                    className="solar-slider w-full"
                    aria-label="อัตราดอกเบี้ยต่อปี"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-300">ระยะเวลาผ่อนชำระ</span>
                    <span className="font-mono font-semibold tabular-nums text-cyan-700 dark:text-cyan-300">
                      {loanYears} ปี ({loanYears * 12} งวด)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={loanYears}
                    onChange={(e) => setLoanYears(Number(e.target.value))}
                    className="solar-slider w-full"
                    aria-label="ระยะเวลาผ่อนชำระ"
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800/80">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">ค่างวดต่อเดือน</p>
                  <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                    ฿{formatBaht(activeResult.loanMonthlyPayment)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">ประหยัดค่าไฟ/เดือน</p>
                  <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-300">
                    ฿{formatBaht(activeResult.avgMonthlyTotalBenefit)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">เงินสดสุทธิต่อเดือน</p>
                  <p
                    className={`mt-0.5 font-mono text-2xl font-bold tabular-nums ${
                      activeResult.loanNetMonthlyCashflow >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {activeResult.loanNetMonthlyCashflow >= 0 ? '+' : ''}฿
                    {formatBaht(activeResult.loanNetMonthlyCashflow)}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                {activeResult.netCost === 0
                  ? 'ชุดนี้หักเงินอุดหนุนรัฐครบเต็มจำนวนแล้ว จึงไม่มียอดกู้ผ่อนรายเดือน'
                  : activeResult.loanNetMonthlyCashflow >= 0
                  ? `คุ้มตั้งแต่งวดแรก! เงินที่ประหยัดได้สูงกว่าค่างวดถึง ฿${formatBaht(activeResult.loanNetMonthlyCashflow)}/เดือน`
                  : `จ่ายเพิ่มจากค่าไฟเดิมเพียง ฿${formatBaht(Math.abs(activeResult.loanNetMonthlyCashflow))}/เดือน และหลังจากผ่อนครบ ${loanYears} ปีจะรับผลประโยชน์เต็ม 100%`}
              </p>
            </div>

            {/* Environmental Impact & Program Summary */}
            <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0d2024]">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  ผลลัพธ์ด้านสิ่งแวดล้อม
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-teal-50/70 p-4 dark:bg-teal-950/40">
                    <Leaf className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatNumber(activeResult.co2SavedTon25Years, 1)}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      ตัน CO₂ ที่ลดได้ใน 25 ปี
                    </p>
                  </div>
                  <div className="rounded-xl bg-cyan-50/70 p-4 dark:bg-cyan-950/40">
                    <Trees className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatBaht(activeResult.equivalentTrees)}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      เทียบเท่าปลูกต้นไม้ใหญ่/ปี
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600 dark:border-slate-800/80 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">
                  สรุปสิทธิโครงการโซลาร์ภาคประชาชน
                </p>
                <p>· สนับสนุนค่าอุปกรณ์และติดตั้งตามจริงสูงสุด 75,000 บาท</p>
                <p>· ขนาดกำลังผลิตร่วมโครงการได้ 3 kWp ถึง 10 kWp</p>
                <p>· เปลี่ยนมิเตอร์ Smart Meter ฟรี ขายไฟคืน 2.20 บาท/หน่วย</p>
                <p>· เปิดรับลงทะเบียนถึง 31 มีนาคม 2570 (กฟน./กฟภ.)</p>
              </div>
            </div>
          </div>
        </section>

        {/* 05. Live Visitor Statistics from Firebase */}
        <VisitorStatsSection
          stats={visitStats}
          dailyStats={dailyStats}
          loading={visitorLoading}
          error={visitorError}
          isDark={isDark}
          onRefresh={() => void refreshVisitorStats()}
          onOpenAdminHistory={() => setVisitHistoryOpen(true)}
        />

        {/* 06. Developer Profile */}
        <DeveloperProfile />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 no-print dark:border-slate-800 dark:bg-[#071519]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="space-y-1">
            <p>
              © {new Date().getFullYear()} SuriyaSolar · พัฒนาโดย{' '}
              <a
                href="#developer"
                className="font-medium text-slate-700 hover:text-teal-700 hover:underline dark:text-slate-200 dark:hover:text-teal-400"
              >
                นายวุฒิพงศ์ คงสิบ
              </a>{' '}
              · ข้อมูลเป็นการประมาณการเบื้องต้นสำหรับบ้านอยู่อาศัย
            </p>
            {visitStats && (
              <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                ผู้เข้าชมสะสม {formatBaht(visitStats.totalVisits)} ครั้ง · วันนี้ {formatBaht(visitStats.dailyCount)} ครั้ง
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setVisitHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400"
            >
              <BarChart2 className="h-4 w-4" />
              ประวัติการเข้าชม
            </button>
            <button
              type="button"
              onClick={() => setPdfOpen(true)}
              className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              <FileDown className="h-4 w-4" />
              ดาวน์โหลดรายงานสรุป PDF
            </button>
          </div>
        </div>
      </footer>

      {/* PDF Export Modal */}
      <PdfReportModal
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        result={activeResult}
        allResults={allResults}
        applianceSummary={applianceSummary}
        appliances={appliances}
        region={activeRegion}
        tariffRate={tariffRate}
        applySubsidy={applySubsidy}
        includeExportFeedIn={includeExportFeedIn}
        loanAnnualRatePct={loanAnnualRatePct}
        loanYears={loanYears}
      />

      {/* Visitor History & Analytics Modal */}
      <VisitorHistoryModal
        open={visitHistoryOpen}
        onClose={() => setVisitHistoryOpen(false)}
        stats={visitStats}
        onStatsRefresh={setVisitStats}
      />
    </div>
  );
}
