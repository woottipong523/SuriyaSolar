import React, { useMemo, useState } from 'react';
import {
  AirVent,
  Car,
  Computer,
  Droplets,
  Fan,
  Flame,
  Lightbulb,
  Microwave,
  Minus,
  Moon,
  Plus,
  Refrigerator,
  RotateCcw,
  Sun,
  Trash2,
  Tv,
  Utensils,
  WashingMachine,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  ApplianceCategory,
  ApplianceItem,
  CATEGORY_LABELS,
  HOUSEHOLD_PRESETS,
  SolarSizeKey,
} from '../data/solarData';
import { ApplianceSummary, formatBaht, formatNumber } from '../utils/solarCalculator';

interface ApplianceCalculatorProps {
  appliances: ApplianceItem[];
  summary: ApplianceSummary;
  tariffRate: number;
  onUpdateAppliance: (id: string, patch: Partial<Pick<ApplianceItem, 'qty' | 'dayHours' | 'nightHours'>>) => void;
  onApplyPreset: (presetId: string, recommendedSize: SolarSizeKey) => void;
  onAddCustomAppliance: (item: Omit<ApplianceItem, 'id' | 'isCustom'>) => void;
  onRemoveCustomAppliance: (id: string) => void;
  onResetZero: () => void;
}

function renderApplianceIcon(iconKey: ApplianceItem['iconKey'], className = 'h-5 w-5') {
  switch (iconKey) {
    case 'air':
      return <AirVent className={className} />;
    case 'fridge':
      return <Refrigerator className={className} />;
    case 'pump':
      return <Droplets className={className} />;
    case 'tv':
      return <Tv className={className} />;
    case 'pc':
      return <Computer className={className} />;
    case 'fan':
      return <Fan className={className} />;
    case 'light':
      return <Lightbulb className={className} />;
    case 'rice':
      return <Utensils className={className} />;
    case 'microwave':
      return <Microwave className={className} />;
    case 'heater':
    case 'induction':
    case 'kettle':
      return <Flame className={className} />;
    case 'washer':
      return <WashingMachine className={className} />;
    case 'ev':
      return <Car className={className} />;
    case 'router':
      return <Wifi className={className} />;
    default:
      return <Zap className={className} />;
  }
}

export const ApplianceCalculator: React.FC<ApplianceCalculatorProps> = ({
  appliances,
  summary,
  tariffRate,
  onUpdateAppliance,
  onApplyPreset,
  onAddCustomAppliance,
  onRemoveCustomAppliance,
  onResetZero,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ApplianceCategory | 'all'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customWatts, setCustomWatts] = useState(500);
  const [customQty, setCustomQty] = useState(1);
  const [customDayHours, setCustomDayHours] = useState(2);
  const [customNightHours, setCustomNightHours] = useState(1);
  const [customCategory, setCustomCategory] = useState<ApplianceCategory>('living');
  const [formError, setFormError] = useState('');

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return appliances;
    return appliances.filter((a) => a.category === selectedCategory);
  }, [appliances, selectedCategory]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) {
      setFormError('กรุณาระบุชื่อเครื่องใช้ไฟฟ้า');
      return;
    }
    if (customWatts <= 0 || customWatts > 25000) {
      setFormError('กำลังไฟต้องอยู่ระหว่าง 1 – 25,000 วัตต์');
      return;
    }
    setFormError('');
    onAddCustomAppliance({
      name: trimmed,
      category: customCategory,
      iconKey: 'custom',
      watts: Math.round(customWatts),
      qty: Math.max(1, Math.round(customQty)),
      dayHours: Math.max(0, Math.min(10, customDayHours)),
      nightHours: Math.max(0, Math.min(14, customNightHours)),
    });
    setCustomName('');
    setCustomWatts(500);
    setCustomQty(1);
    setCustomDayHours(2);
    setCustomNightHours(1);
    setShowAddForm(false);
  };

  return (
    <section id="appliances" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            02. คำนวณเครื่องใช้ไฟฟ้าในบ้าน
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            เลือกอุปกรณ์ที่ใช้ไฟจริง เพื่อประเมินจุดคุ้มทุนที่แม่นยำ
          </h2>
          <p className="max-w-2xl text-base text-slate-600 dark:text-slate-300">
            ปรับจำนวนเครื่องและชั่วโมงใช้งานช่วงกลางวัน (08:00–17:00) และกลางคืน ยิ่งใช้ไฟช่วงมีแดดมาก ยิ่งประหยัดเต็มหน่วยและคืนทุนไว
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <Plus className="h-4 w-4" />
            เพิ่มอุปกรณ์เอง
          </button>
          <button
            type="button"
            onClick={onResetZero}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            ล้างรายการ
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {HOUSEHOLD_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onApplyPreset(preset.id, preset.recommendedSize)}
            className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-teal-500/70 hover:bg-teal-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-slate-800 dark:bg-[#0d2024] dark:hover:border-teal-400/70 dark:hover:bg-teal-950/30"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-base font-semibold text-slate-900 dark:text-slate-50">
                {preset.label}
              </span>
              <span className="text-xs font-medium text-teal-700 dark:text-teal-400">
                แนะนำ {preset.recommendedSize.toUpperCase()}
              </span>
            </div>
            <span className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {preset.description}
            </span>
          </button>
        ))}
      </div>

      {/* Summary Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-4 md:items-center">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">การใช้ไฟรวมต่อเดือน</p>
            <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatNumber(summary.monthlyKwh, 0)}{' '}
              <span className="font-sans text-sm font-normal text-slate-500 dark:text-slate-400">
                หน่วย
              </span>
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">ค่าไฟประมาณการ (ก่อนติด)</p>
            <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              ฿{formatBaht(summary.monthlyBillBeforeSolar)}{' '}
              <span className="font-sans text-sm font-normal text-slate-500 dark:text-slate-400">
                / เดือน
              </span>
            </p>
          </div>
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-teal-700 dark:text-teal-300">
                <Sun className="h-4 w-4" />
                กลางวัน {formatNumber(summary.monthlyDayKwh, 0)} หน่วย ({Math.round(summary.daytimeSharePct)}%)
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                <Moon className="h-4 w-4" />
                กลางคืน {formatNumber(summary.monthlyNightKwh, 0)} หน่วย ({Math.round(100 - summary.daytimeSharePct)}%)
              </span>
            </div>
            <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-200"
                style={{ width: `${summary.daytimeSharePct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              จำนวนเครื่องที่เลือกใช้งาน: <span className="tabular-nums font-medium">{summary.activeCount}</span> เครื่อง · คำนวณที่อัตราค่าไฟ {tariffRate.toFixed(2)} บาท/หน่วย
            </p>
          </div>
        </div>
      </div>

      {/* Add custom appliance form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCustom}
          className="rounded-2xl border border-teal-300 bg-teal-50/50 p-5 dark:border-teal-700/70 dark:bg-teal-950/20"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              เพิ่มเครื่องใช้ไฟฟ้าที่ต้องการคำนวณ
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              ปิด
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                ชื่ออุปกรณ์
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="เช่น ปั๊มสระว่ายน้ำ, เครื่องอบจาน"
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                กำลังไฟ (วัตต์)
              </label>
              <input
                type="number"
                min={1}
                max={25000}
                value={customWatts}
                onChange={(e) => setCustomWatts(Number(e.target.value))}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                หมวดหมู่
              </label>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ApplianceCategory)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="cooling">แอร์และพัดลม</option>
                <option value="kitchen">ครัวและน้ำ</option>
                <option value="living">ห้องนั่งเล่นและทำงาน</option>
                <option value="ev">EV และงานบ้าน</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                กลางวัน (ชม.)
              </label>
              <input
                type="number"
                min={0}
                max={10}
                step={0.5}
                value={customDayHours}
                onChange={(e) => setCustomDayHours(Number(e.target.value))}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                กลางคืน (ชม.)
              </label>
              <input
                type="number"
                min={0}
                max={14}
                step={0.5}
                value={customNightHours}
                onChange={(e) => setCustomNightHours(Number(e.target.value))}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
          {formError && <p className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{formError}</p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <span>จำนวน:</span>
              <input
                type="number"
                min={1}
                max={50}
                value={customQty}
                onChange={(e) => setCustomQty(Number(e.target.value))}
                className="min-h-10 w-20 rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <span>เครื่อง</span>
            </div>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              เพิ่มเข้าตารางคำนวณ
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(Object.keys(CATEGORY_LABELS) as Array<ApplianceCategory | 'all'>).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-10 whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0d2024] dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {/* Appliance Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item) => {
          const isActive = item.qty > 0 && (item.dayHours > 0 || item.nightHours > 0);
          const monthlyKwh = ((item.watts * item.qty * (item.dayHours + item.nightHours)) / 1000) * 30;
          const monthlyBaht = monthlyKwh * tariffRate;

          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                isActive
                  ? 'border-teal-300/90 bg-white dark:border-teal-700/80 dark:bg-[#0d2024]'
                  : 'border-slate-200 bg-slate-50/70 opacity-85 dark:border-slate-800/80 dark:bg-[#0a181c]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300'
                          : 'bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {renderApplianceIcon(item.iconKey, 'h-5 w-5')}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-slate-50">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">{formatNumber(item.watts)}</span> W ·{' '}
                        <span className="font-mono tabular-nums">{formatNumber(monthlyKwh, 1)}</span> หน่วย/ด.
                      </p>
                    </div>
                  </div>
                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => onRemoveCustomAppliance(item.id)}
                      aria-label={`ลบ ${item.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Sliders for day/night */}
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <Sun className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                        กลางวัน
                      </span>
                      <span className="font-mono font-medium tabular-nums text-teal-700 dark:text-teal-300">
                        {item.dayHours} ชม./วัน
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      step={0.5}
                      value={item.dayHours}
                      onChange={(e) =>
                        onUpdateAppliance(item.id, { dayHours: Number(e.target.value) })
                      }
                      className="solar-slider w-full"
                      aria-label={`ชั่วโมงกลางวันของ ${item.name}`}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <Moon className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                        กลางคืน
                      </span>
                      <span className="font-mono font-medium tabular-nums text-slate-700 dark:text-slate-300">
                        {item.nightHours} ชม./วัน
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={14}
                      step={0.5}
                      value={item.nightHours}
                      onChange={(e) =>
                        onUpdateAppliance(item.id, { nightHours: Number(e.target.value) })
                      }
                      className="solar-slider w-full"
                      aria-label={`ชั่วโมงกลางคืนของ ${item.name}`}
                    />
                  </div>
                </div>
              </div>

              {/* Footer: qty stepper + monthly baht */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAppliance(item.id, { qty: Math.max(0, item.qty - 1) })
                    }
                    aria-label={`ลดจำนวน ${item.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAppliance(item.id, { qty: Math.min(30, item.qty + 1) })
                    }
                    aria-label={`เพิ่มจำนวน ${item.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-800 transition-colors hover:bg-teal-100 active:scale-95 dark:border-teal-800 dark:bg-teal-900/40 dark:text-teal-200 dark:hover:bg-teal-900/70"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500 dark:text-slate-400">ค่าไฟ/เดือน</p>
                  <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                    ฿{formatBaht(monthlyBaht)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
