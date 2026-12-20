import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Clock, TrendingUp } from 'lucide-react';
import { formatBaht, SolarCalculationResult } from '../utils/solarCalculator';

interface SolarChartsProps {
  result: SolarCalculationResult;
  isDark: boolean;
}

type ChartTab = 'roi' | 'monthly' | 'hourly';

export const SolarCharts: React.FC<SolarChartsProps> = ({ result, isDark }) => {
  const [activeTab, setActiveTab] = useState<ChartTab>('roi');

  const gridColor = isDark ? '#1a353b' : '#e2eceb';
  const tickColor = isDark ? '#98b8bb' : '#526b6e';
  const tooltipBg = isDark ? '#0d2024' : '#ffffff';
  const tooltipBorder = isDark ? '#244b52' : '#cfe0df';
  const tooltipText = isDark ? '#ebf7f6' : '#0a2024';

  const roiStrokeSub = isDark ? '#2dd4bf' : '#0d9488';
  const roiStrokeFull = isDark ? '#38bdf8' : '#0284c7';
  const billBeforeColor = isDark ? '#475569' : '#cbd5e1';
  const billAfterColor = isDark ? '#0ea5e9' : '#0284c7';
  const savingsColor = isDark ? '#14b8a6' : '#0d9488';

  const paybackMarkerYear =
    result.paybackYearsWithSubsidy <= 0
      ? 0
      : Math.min(25, Math.ceil(result.paybackYearsWithSubsidy));

  return (
    <section id="charts" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            03. กราฟจุดคุ้มทุนและเงินประหยัด
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            วิเคราะห์กระแสเงินสด 25 ปี และโปรไฟล์ไฟฟ้า 24 ชั่วโมง
          </h2>
          <p className="max-w-2xl text-base text-slate-600 dark:text-slate-300">
            รวมการเสื่อมแผงเฉลี่ย 0.45%/ปี ค่าไฟฟ้าปรับขึ้น 2%/ปี และกันงบเปลี่ยนอินเวอร์เตอร์ในปีที่ 12 แล้ว
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0d2024]">
          <button
            type="button"
            onClick={() => setActiveTab('roi')}
            className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              activeTab === 'roi'
                ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            คุ้มทุน 25 ปี
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('monthly')}
            className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              activeTab === 'monthly'
                ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            รายเดือน
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hourly')}
            className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              activeTab === 'hourly'
                ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Clock className="h-4 w-4" />
            24 ชั่วโมง
          </button>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#0d2024]">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {activeTab === 'roi' && 'กระแสเงินสดสะสม 25 ปี (เปรียบเทียบสิทธิอุดหนุนรัฐ 75,000 บาท)'}
              {activeTab === 'monthly' && 'เปรียบเทียบค่าไฟเดิม ค่าไฟหลังติดตั้ง และเงินประหยัดทั้ง 12 เดือน'}
              {activeTab === 'hourly' && 'การผลิตไฟจากโซลาร์ เทียบกับการใช้ไฟฟ้าในบ้านตลอด 24 ชั่วโมง'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {activeTab === 'roi' &&
                `จุดคุ้มทุนหลังหักอุดหนุน: ${
                  result.paybackYearsWithSubsidy <= 0
                    ? 'คืนทุนทันทีตั้งแต่วันแรก'
                    : `ประมาณ ${result.paybackYearsWithSubsidy} ปี`
                } · ไม่หักอุดหนุน: ${result.paybackYearsNoSubsidy} ปี`}
              {activeTab === 'monthly' &&
                `ผลิตไฟเฉลี่ย ${formatBaht(result.avgMonthlyGenerationKwh)} หน่วย/เดือน · ประหยัดและขายไฟคืนเฉลี่ย ฿${formatBaht(result.avgMonthlyTotalBenefit)}/เดือน`}
              {activeTab === 'hourly' &&
                'พื้นที่สีเขียวอมฟ้าแสดงช่วงเวลาที่โซลาร์ผลิตไฟและจ่ายให้เครื่องใช้ไฟฟ้าในบ้านโดยตรง'}
            </p>
          </div>
          <span className="font-mono text-sm font-medium tabular-nums text-teal-700 dark:text-teal-300">
            ชุด {result.packageInfo.label}
          </span>
        </div>

        <div className="h-[340px] w-full sm:h-[380px]">
          {activeTab === 'roi' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={result.yearlyRoi}
                margin={{ top: 12, right: 16, left: 6, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="gradWithSub" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={roiStrokeSub} stopOpacity={0.32} />
                    <stop offset="95%" stopColor={roiStrokeSub} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradNoSub" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={roiStrokeFull} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={roiStrokeFull} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={tickColor}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  stroke={tickColor}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${(Number(v) / 1000).toFixed(0)}k`}
                  width={54}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '12px',
                    color: tooltipText,
                    fontSize: '13px',
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    `฿${formatBaht(Number(value))}`,
                    String(name),
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '12px' }} />
                <ReferenceLine y={0} stroke={isDark ? '#64748b' : '#94a3b8'} strokeWidth={1.5} />
                {result.paybackYearsWithSubsidy > 0 && result.paybackYearsWithSubsidy < 25 && (
                  <ReferenceLine
                    x={`ปี ${paybackMarkerYear}`}
                    stroke={roiStrokeSub}
                    strokeDasharray="4 4"
                    label={{
                      value: `จุดคืนทุน ~${result.paybackYearsWithSubsidy} ปี`,
                      position: 'insideTopRight',
                      fill: roiStrokeSub,
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="cumulativeWithSubsidy"
                  name="กำไรสะสม (หักรัฐ 75,000 บ.)"
                  stroke={roiStrokeSub}
                  strokeWidth={2.75}
                  fill="url(#gradWithSub)"
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeNoSubsidy"
                  name="กำไรสะสม (ไม่หักอุดหนุน)"
                  stroke={roiStrokeFull}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#gradNoSub)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'monthly' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={result.monthlyData}
                margin={{ top: 12, right: 16, left: 6, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke={tickColor}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke={tickColor}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `฿${(Number(v) / 1000).toFixed(1)}k`}
                  width={56}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '12px',
                    color: tooltipText,
                    fontSize: '13px',
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    `฿${formatBaht(Number(value))}`,
                    String(name),
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '12px' }} />
                <Bar
                  dataKey="billBefore"
                  name="ค่าไฟเดิม"
                  fill={billBeforeColor}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="billAfter"
                  name="ค่าไฟหลังติดโซลาร์"
                  fill={billAfterColor}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="totalSavings"
                  name="ประหยัด+ขายไฟคืน"
                  fill={savingsColor}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'hourly' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={result.hourlyProfile}
                margin={{ top: 12, right: 16, left: 6, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="gradSolarKw" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={savingsColor} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={savingsColor} stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="gradLoadKw" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={billAfterColor} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={billAfterColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="hour"
                  stroke={tickColor}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  interval={2}
                />
                <YAxis
                  stroke={tickColor}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v} kW`}
                  width={56}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '12px',
                    color: tooltipText,
                    fontSize: '13px',
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    `${Number(value).toFixed(2)} kW`,
                    String(name),
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="solarKw"
                  name="กำลังผลิตโซลาร์ (kW)"
                  stroke={savingsColor}
                  strokeWidth={2.5}
                  fill="url(#gradSolarKw)"
                />
                <Area
                  type="monotone"
                  dataKey="loadKw"
                  name="การใช้ไฟในบ้าน (kW)"
                  stroke={billAfterColor}
                  strokeWidth={2}
                  fill="url(#gradLoadKw)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bottom quick energy balance row */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800/80">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">ผลิตได้ใช้เองโดยตรง (ลดเต็มหน่วย)</p>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-teal-700 dark:text-teal-300">
              {formatBaht(result.avgMonthlySelfConsumedKwh)} หน่วย/เดือน · ฿{formatBaht(result.avgMonthlyBillSavings)}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">ขายไฟส่วนเกินคืน กฟน./กฟภ. (2.20 บ.)</p>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-cyan-700 dark:text-cyan-300">
              {formatBaht(result.avgMonthlyExportedKwh)} หน่วย/เดือน · ฿{formatBaht(result.avgMonthlyExportIncome)}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">ค่าไฟคงเหลือที่จ่ายให้การไฟฟ้า</p>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
              ฿{formatBaht(result.avgBillAfterSolar)}/เดือน (ลดลง {Math.round(result.billReductionPct)}%)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
