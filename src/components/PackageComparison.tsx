import React from 'react';
import { Check, Info, Layers, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import {
  EquipmentTier,
  SOLAR_PACKAGES,
  SolarSizeKey,
} from '../data/solarData';
import {
  formatBaht,
  formatPaybackText,
  SolarCalculationResult,
} from '../utils/solarCalculator';

interface PackageComparisonProps {
  selectedSize: SolarSizeKey;
  equipmentTier: EquipmentTier;
  applySubsidy: boolean;
  includeExportFeedIn: boolean;
  customPriceOverride: Record<SolarSizeKey, number>;
  allResults: Record<SolarSizeKey, SolarCalculationResult>;
  onSelectSize: (size: SolarSizeKey) => void;
  onChangeTier: (tier: EquipmentTier) => void;
  onToggleSubsidy: (next: boolean) => void;
  onToggleExport: (next: boolean) => void;
  onUpdatePrice: (size: SolarSizeKey, price: number) => void;
  onResetPrices: () => void;
}

const SIZE_KEYS: SolarSizeKey[] = ['3kw', '5kw', '10kw'];

export const PackageComparison: React.FC<PackageComparisonProps> = ({
  selectedSize,
  equipmentTier,
  applySubsidy,
  includeExportFeedIn,
  customPriceOverride,
  allResults,
  onSelectSize,
  onChangeTier,
  onToggleSubsidy,
  onToggleExport,
  onUpdatePrice,
  onResetPrices,
}) => {
  const activeResult = allResults[selectedSize];

  return (
    <section id="packages" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            01. เปรียบเทียบขนาดติดตั้งและราคาประมาณการ
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            เลือกขนาดโซลาร์รูฟท็อป 3 kW · 5 kW · 10 kW
          </h2>
          <p className="max-w-2xl text-base text-slate-600 dark:text-slate-300">
            อ้างอิงมาตรการโซลาร์ภาคประชาชน ลดค่าซื้อและติดตั้งตามจริงสูงสุด 75,000 บาทต่อราย สามารถปรับราคาตามใบเสนอราคาจริงได้
          </p>
        </div>

        {/* Tier Segmented Toggle */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0d2024]">
          <button
            type="button"
            onClick={() => onChangeTier('standard')}
            className={`min-h-10 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              equipmentTier === 'standard'
                ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            มาตรฐานโครงการรัฐ
          </button>
          <button
            type="button"
            onClick={() => onChangeTier('premium')}
            className={`min-h-10 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              equipmentTier === 'premium'
                ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            สเปกพรีเมียม Tier-1
          </button>
        </div>
      </div>

      {/* 3 Package Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {SIZE_KEYS.map((key) => {
          const pkg = SOLAR_PACKAGES[key];
          const res = allResults[key];
          const isSelected = selectedSize === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectSize(key)}
              className={`flex h-full flex-col justify-between rounded-2xl border p-6 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${
                isSelected
                  ? 'border-teal-600 bg-white ring-1 ring-teal-600/30 dark:border-teal-400 dark:bg-[#0e262b] dark:ring-teal-400/30'
                  : 'border-slate-200 bg-white hover:border-teal-400/70 dark:border-slate-800 dark:bg-[#0d2024] dark:hover:border-teal-600/60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
                      {pkg.phase} · {pkg.panelsStandard} แผง ({pkg.panelWatt}W)
                    </p>
                    <h3 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {pkg.label}
                    </h3>
                  </div>
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isSelected
                        ? 'bg-teal-600 text-white dark:bg-teal-400 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                    }`}
                  >
                    <Check className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {pkg.recommendedFor} · {pkg.billRangeText}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                      ฿{formatBaht(res.netCost)}
                    </span>
                    {res.subsidyApplied > 0 && (
                      <span className="font-mono text-sm tabular-nums text-slate-400 line-through">
                        ฿{formatBaht(res.installPrice)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-teal-700 dark:text-teal-300">
                    {res.subsidyApplied > 0
                      ? `หักเงินอุดหนุนภาครัฐแล้ว ฿${formatBaht(res.subsidyApplied)}`
                      : 'ราคาเต็มไม่รวมเงินอุดหนุน'}
                  </p>
                </div>

                <dl className="mt-5 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">ประหยัดไฟเฉลี่ย</dt>
                    <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                      ฿{formatBaht(res.avgMonthlyTotalBenefit)}/เดือน
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">ระยะเวลาคืนทุน</dt>
                    <dd className="font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-300">
                      {formatPaybackText(res.paybackYearsWithSubsidy)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">ผลิตไฟเฉลี่ย</dt>
                    <dd className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {formatBaht(res.avgMonthlyGenerationKwh)} หน่วย/เดือน
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">พื้นที่หลังคา</dt>
                    <dd className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      ประมาณ {pkg.roofAreaSqm} ตร.ม.
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-3.5 text-sm font-semibold text-teal-700 dark:border-slate-800/80 dark:text-teal-300">
                {isSelected ? 'กำลังใช้งานชุดนี้ในการคำนวณ' : 'คลิกเพื่อเลือกคำนวณชุดนี้'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Price Customization & Policy Switches */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-[#0d2024]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                ปรับราคาติดตั้งประมาณการ (ชุด {activeResult.packageInfo.label})
              </h3>
            </div>
            <button
              type="button"
              onClick={onResetPrices}
              className="text-sm font-medium text-cyan-700 hover:underline dark:text-cyan-400"
            >
              คืนค่าราคาอ้างอิง
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <input
              type="range"
              min={selectedSize === '3kw' ? 65000 : selectedSize === '5kw' ? 115000 : 200000}
              max={selectedSize === '3kw' ? 145000 : selectedSize === '5kw' ? 210000 : 380000}
              step={1000}
              value={customPriceOverride[selectedSize]}
              onChange={(e) => onUpdatePrice(selectedSize, Number(e.target.value))}
              className="solar-slider flex-1"
              aria-label="ปรับราคาติดตั้งประมาณการ"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500 dark:text-slate-400">฿</span>
              <input
                type="number"
                min={50000}
                max={600000}
                step={1000}
                value={customPriceOverride[selectedSize]}
                onChange={(e) =>
                  onUpdatePrice(selectedSize, Math.max(50000, Number(e.target.value) || 0))
                }
                className="min-h-11 w-32 rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base font-semibold tabular-nums text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/60">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  หักเงินอุดหนุนรัฐ 75,000 บ.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">โครงการโซลาร์ภาคประชาชน</p>
              </div>
              <input
                type="checkbox"
                checked={applySubsidy}
                onChange={(e) => onToggleSubsidy(e.target.checked)}
                className="h-5 w-5 rounded accent-teal-600"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/60">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  รวมรายได้ขายไฟคืน (2.20 บ.)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">เปลี่ยน Smart Meter ฟรี</p>
              </div>
              <input
                type="checkbox"
                checked={includeExportFeedIn}
                onChange={(e) => onToggleExport(e.target.checked)}
                className="h-5 w-5 rounded accent-teal-600"
              />
            </label>
          </div>
        </div>

        {/* Photographic highlight card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 lg:col-span-5 dark:border-slate-800">
          <img
            src="/src/assets/images/solar_panel_detail_1797735219047.jpg"
            alt="แผงโซลาร์เซลล์ Monocrystalline บนหลังคาบ้าน"
            referrerPolicy="no-referrer"
            className="h-full min-h-[220px] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <div className="flex items-center gap-2 text-sm text-teal-300">
              <ShieldCheck className="h-4 w-4" />
              <span>มาตรฐานแผง Tier-1 · รับประกันประสิทธิภาพ {activeResult.packageInfo.warrantyPanelYears} ปี</span>
            </div>
            <p className="mt-1.5 text-lg font-semibold leading-snug">
              รับประกันอินเวอร์เตอร์ {activeResult.packageInfo.warrantyInverterYears} ปี พร้อมระบบตัดไฟอัตโนมัติ (Rapid Shutdown)
            </p>
            <p className="mt-1 text-sm text-slate-200">
              <Layers className="mr-1 inline h-4 w-4 text-cyan-300" />
              {equipmentTier === 'standard'
                ? 'ชุดมาตรฐานผ่านเกณฑ์ราคากลางโครงการรัฐ'
                : 'ชุดพรีเมียม N-Type TOPCon ประสิทธิภาพสูง รองรับแบตเตอรี่ในอนาคต'}
            </p>
          </div>
        </div>
      </div>

      {/* Side-by-side comparison table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d2024]">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80">
          <Info className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            ตารางเปรียบเทียบความคุ้มค่าทั้ง 3 ขนาด (คำนวณตามเครื่องใช้ไฟฟ้าของคุณ)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
              <tr>
                <th className="px-5 py-3.5 font-semibold">รายการเปรียบเทียบ</th>
                <th className="px-5 py-3.5 text-right font-semibold">3 kW (6 แผง)</th>
                <th className="px-5 py-3.5 text-right font-semibold">5 kW (9 แผง)</th>
                <th className="px-5 py-3.5 text-right font-semibold">10 kW (18 แผง)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              <tr>
                <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">ราคาติดตั้งก่อนหักอุดหนุน</td>
                {SIZE_KEYS.map((k) => (
                  <td key={k} className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ฿{formatBaht(allResults[k].installPrice)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">ยอดจ่ายสุทธิ (หลังหักรัฐ)</td>
                {SIZE_KEYS.map((k) => (
                  <td key={k} className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-300">
                    ฿{formatBaht(allResults[k].netCost)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">ประหยัด + ขายไฟคืนเฉลี่ย/เดือน</td>
                {SIZE_KEYS.map((k) => (
                  <td key={k} className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ฿{formatBaht(allResults[k].avgMonthlyTotalBenefit)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">ระยะเวลาคืนทุน</td>
                {SIZE_KEYS.map((k) => (
                  <td key={k} className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-cyan-700 dark:text-cyan-300">
                    {formatPaybackText(allResults[k].paybackYearsWithSubsidy)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">กำไรสุทธิสะสม 25 ปี</td>
                {SIZE_KEYS.map((k) => (
                  <td key={k} className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    ฿{formatBaht(allResults[k].roi25YearNetWithSubsidy)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
