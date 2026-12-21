import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarDays,
  Clock,
  Eye,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  TrendingUp,
} from 'lucide-react';
import {
  DailyStatsPoint,
  getBangkokDateString,
  SiteStatsRecord,
} from '../lib/visitTracker';
import { formatBaht } from '../utils/solarCalculator';

interface VisitorStatsSectionProps {
  stats: SiteStatsRecord | null;
  dailyStats: DailyStatsPoint[];
  loading: boolean;
  error: string;
  isDark: boolean;
  onRefresh: () => void;
  onOpenAdminHistory: () => void;
}

function formatThaiDateTime(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const VisitorStatsSection: React.FC<VisitorStatsSectionProps> = ({
  stats,
  dailyStats,
  loading,
  error,
  isDark,
  onRefresh,
  onOpenAdminHistory,
}) => {
  const todayStr = getBangkokDateString(0);

  const todayVisits = useMemo(() => {
    if (!stats) return 0;
    if (stats.lastVisitedDate === todayStr) return stats.dailyCount;
    const todayEntry = dailyStats.find((d) => d.date === todayStr);
    return todayEntry?.visits ?? 0;
  }, [stats, dailyStats, todayStr]);

  // Synchronize today's bar with site_stats/overview if daily_stats was added after earlier visits today
  const chartData = useMemo(() => {
    return dailyStats.map((point) => {
      if (point.date === todayStr && todayVisits > point.visits) {
        return { ...point, visits: todayVisits };
      }
      return point;
    });
  }, [dailyStats, todayStr, todayVisits]);

  const weeklySummary = useMemo(() => {
    let total7Days = 0;
    let mobile = 0;
    let tablet = 0;
    let desktop = 0;
    for (const d of chartData) {
      total7Days += d.visits;
      mobile += d.mobileVisits;
      tablet += d.tabletVisits;
      desktop += d.desktopVisits;
    }
    const deviceTotal = mobile + tablet + desktop;
    return {
      total7Days,
      mobile,
      tablet,
      desktop,
      deviceTotal,
      mobilePct: deviceTotal > 0 ? Math.round((mobile / deviceTotal) * 100) : 0,
      tabletPct: deviceTotal > 0 ? Math.round((tablet / deviceTotal) * 100) : 0,
      desktopPct: deviceTotal > 0 ? Math.round((desktop / deviceTotal) * 100) : 0,
    };
  }, [chartData]);

  const gridColor = isDark ? '#1a353b' : '#e2eceb';
  const tickColor = isDark ? '#98b8bb' : '#526b6e';
  const tooltipBg = isDark ? '#0d2024' : '#ffffff';
  const tooltipBorder = isDark ? '#244b52' : '#cfe0df';
  const tooltipText = isDark ? '#ebf7f6' : '#0a2024';
  const barColor = isDark ? '#2dd4bf' : '#0d9488';

  return (
    <section id="visitors" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            05. สถิติผู้เข้าใช้งานเว็บไซต์
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            ข้อมูลการเข้าชมเว็บไซต์แบบเรียลไทม์จากฐานข้อมูล
          </h2>
          <p className="max-w-2xl text-base text-slate-600 dark:text-slate-300">
            ดึงข้อมูลสรุปผู้เข้าใช้งานจริงจาก Firebase Firestore โดยนับเซสชันละ 1 ครั้งและไม่เก็บข้อมูลส่วนบุคคล
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-teal-500 hover:text-teal-700 disabled:opacity-60 dark:border-slate-700 dark:bg-[#0d2024] dark:text-slate-100 dark:hover:border-teal-400 dark:hover:text-teal-300"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            รีเฟรชข้อมูล
          </button>
          <button
            type="button"
            onClick={onOpenAdminHistory}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <ShieldCheck className="h-4 w-4" />
            ดูบันทึกประวัติละเอียด
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 px-5 py-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* 4-Column Live KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            <Eye className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            ผู้เข้าชมสะสมทั้งหมด
          </div>
          {loading && !stats ? (
            <div className="mt-3 h-8 w-28 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          ) : (
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-teal-700 dark:text-teal-300">
              {stats ? formatBaht(stats.totalVisits) : '0'}
              <span className="ml-1.5 font-sans text-sm font-normal text-slate-500 dark:text-slate-400">
                ครั้ง
              </span>
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            นับรวมตั้งแต่เปิดใช้งานเว็บไซต์
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            <CalendarDays className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            ผู้เข้าชมวันนี้
          </div>
          {loading && !stats ? (
            <div className="mt-3 h-8 w-24 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          ) : (
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
              {formatBaht(todayVisits)}
              <span className="ml-1.5 font-sans text-sm font-normal text-slate-500 dark:text-slate-400">
                ครั้ง
              </span>
            </p>
          )}
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            วันที่ {todayStr} (เวลาไทย)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            <TrendingUp className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            ยอดเข้าชม 7 วันล่าสุด
          </div>
          {loading && chartData.length === 0 ? (
            <div className="mt-3 h-8 w-24 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          ) : (
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatBaht(weeklySummary.total7Days)}
              <span className="ml-1.5 font-sans text-sm font-normal text-slate-500 dark:text-slate-400">
                ครั้ง
              </span>
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            เฉลี่ย {formatBaht(Math.round(weeklySummary.total7Days / 7))} ครั้ง/วัน
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d2024]">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            <Clock className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            เข้าชมครั้งล่าสุด
          </div>
          {loading && !stats ? (
            <div className="mt-3 h-8 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          ) : (
            <p className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatThaiDateTime(stats?.lastVisitedAt ?? null)}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            ซิงค์เวลาจากเซิร์ฟเวอร์ Firestore
          </p>
        </div>
      </div>

      {/* 7-Day Bar Chart + Device Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-8 dark:border-slate-800 dark:bg-[#0d2024]">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                แนวโน้มการเข้าใช้งานย้อนหลัง 7 วัน
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                จำนวนครั้งที่เปิดใช้งานเว็บคำนวณโซลาร์เซลล์ในแต่ละวัน
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-teal-700 dark:text-teal-300">
              7 วันล่าสุด
            </span>
          </div>

          <div className="h-[240px] w-full">
            {loading && chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                กำลังโหลดกราฟสถิติจาก Firebase...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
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
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      border: `1px solid ${tooltipBorder}`,
                      borderRadius: '12px',
                      color: tooltipText,
                      fontSize: '13px',
                    }}
                    formatter={(value: unknown) => [`${formatBaht(Number(value))} ครั้ง`, 'ผู้เข้าชม']}
                  />
                  <Bar
                    dataKey="visits"
                    name="ผู้เข้าชม"
                    fill={barColor}
                    radius={[8, 8, 0, 0]}
                    maxBarSize={44}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Device Breakdown Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-4 dark:border-slate-800 dark:bg-[#0d2024]">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              สัดส่วนอุปกรณ์ผู้เข้าชม (7 วัน)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              แยกตามขนาดหน้าจอที่เข้ามาใช้งาน
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <Smartphone className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    มือถือ
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatBaht(weeklySummary.mobile)} ({weeklySummary.mobilePct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all duration-200"
                    style={{ width: `${weeklySummary.mobilePct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <Monitor className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    เดสก์ท็อป
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatBaht(weeklySummary.desktop)} ({weeklySummary.desktopPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyan-500 transition-all duration-200"
                    style={{ width: `${weeklySummary.desktopPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <Tablet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    แท็บเล็ต
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatBaht(weeklySummary.tablet)} ({weeklySummary.tabletPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                    style={{ width: `${weeklySummary.tabletPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
            ข้อมูลสัดส่วนอุปกรณ์เริ่มสะสมตั้งแต่วันนี้เป็นต้นไป หากต้องการดูบันทึกเวลาและแหล่งที่มาทีละรายการ กดปุ่ม “ดูบันทึกประวัติละเอียด” ด้านบน
          </p>
        </div>
      </div>
    </section>
  );
};
