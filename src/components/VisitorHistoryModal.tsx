import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BarChart2,
  Download,
  Loader2,
  LogIn,
  LogOut,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  X,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAILS, googleProvider } from '../lib/firebase';
import {
  deleteVisitLog,
  fetchRecentVisitLogs,
  fetchSiteStats,
  SiteStatsRecord,
  VisitLogRecord,
} from '../lib/visitTracker';
import { formatBaht } from '../utils/solarCalculator';

interface VisitorHistoryModalProps {
  open: boolean;
  onClose: () => void;
  stats: SiteStatsRecord | null;
  onStatsRefresh: (next: SiteStatsRecord | null) => void;
}

const REGION_THAI: Record<string, string> = {
  central: 'ภาคกลาง/กทม.',
  north: 'ภาคเหนือ',
  northeast: 'ภาคอีสาน',
  south: 'ภาคใต้',
};

const DEVICE_THAI: Record<string, string> = {
  mobile: 'มือถือ',
  tablet: 'แท็บเล็ต',
  desktop: 'เดสก์ท็อป',
};

function formatDateTimeTh(date: Date | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const VisitorHistoryModal: React.FC<VisitorHistoryModalProps> = ({
  open,
  onClose,
  stats,
  onStatsRefresh,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [logs, setLogs] = useState<VisitLogRecord[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'mobile' | 'tablet' | 'desktop'>('all');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      BOOTSTRAPPED_ADMIN_EMAILS.includes(user.email.toLowerCase())
  );

  const loadData = useCallback(async () => {
    setErrorMsg('');
    try {
      const latestStats = await fetchSiteStats();
      onStatsRefresh(latestStats);
    } catch {
      // ignore if stats haven't been created yet
    }

    if (!authReady || !isAdmin) return;
    setLoadingLogs(true);
    try {
      const items = await fetchRecentVisitLogs(50);
      setLogs(items);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Quota exceeded')) {
        setErrorMsg('ใช้งานครบโควตารายวันของ Firestore แล้ว (รีเซ็ตวันถัดไป)');
      } else {
        setErrorMsg('ไม่สามารถโหลดรายการประวัติได้ กรุณาตรวจสอบสิทธิ์ผู้ดูแลระบบ');
      }
    } finally {
      setLoadingLogs(false);
    }
  }, [authReady, isAdmin, onStatsRefresh]);

  useEffect(() => {
    if (open) {
      void loadData();
    }
  }, [open, loadData]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setErrorMsg('ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setLogs([]);
    setErrorMsg('');
  };

  const handleDeleteLog = async (visitId: string) => {
    try {
      await deleteVisitLog(visitId);
      setLogs((prev) => prev.filter((item) => item.id !== visitId));
    } catch {
      setErrorMsg('ไม่สามารถลบรายการดังกล่าวได้');
    }
  };

  const filteredLogs = useMemo(() => {
    if (deviceFilter === 'all') return logs;
    return logs.filter((item) => item.deviceType === deviceFilter);
  }, [logs, deviceFilter]);

  const deviceBreakdown = useMemo(() => {
    let mobile = 0;
    let tablet = 0;
    let desktop = 0;
    for (const item of logs) {
      if (item.deviceType === 'mobile') mobile++;
      else if (item.deviceType === 'tablet') tablet++;
      else desktop++;
    }
    return { mobile, tablet, desktop };
  }, [logs]);

  const handleExportCsv = () => {
    if (filteredLogs.length === 0) return;
    const header = [
      'วันที่',
      'เวลา',
      'อุปกรณ์',
      'ขนาดหน้าจอ',
      'ขนาดโซลาร์',
      'ภูมิภาค',
      'แหล่งที่มา',
      'ภาษา',
    ];
    const rows = filteredLogs.map((l) => [
      l.visitedDate,
      l.createdAt ? l.createdAt.toISOString() : '',
      DEVICE_THAI[l.deviceType] || l.deviceType,
      l.screenSize,
      l.selectedSize.toUpperCase(),
      REGION_THAI[l.region] || l.region,
      l.referrer,
      l.language,
    ]);
    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SuriyaSolar-Visits-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-xs sm:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="สถิติและประวัติการเข้าชมเว็บไซต์"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0d2024]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <BarChart2 className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                สถิติและประวัติการเข้าชมเว็บไซต์
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                บันทึกอัตโนมัติบนฐานข้อมูล Firestore (ไม่เก็บข้อมูลส่วนบุคคล)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Aggregate Public KPI Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                ยอดเข้าชมสะสมทั้งหมด
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-300">
                {stats ? formatBaht(stats.totalVisits) : '—'}{' '}
                <span className="font-sans text-xs font-normal text-slate-500 dark:text-slate-400">
                  ครั้ง
                </span>
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                เข้าชมวันนี้ ({stats?.lastVisitedDate || '—'})
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
                {stats ? formatBaht(stats.dailyCount) : '—'}{' '}
                <span className="font-sans text-xs font-normal text-slate-500 dark:text-slate-400">
                  ครั้ง
                </span>
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                เข้าชมล่าสุด
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatDateTimeTh(stats?.lastVisitedAt ?? null)}
              </p>
            </div>
          </div>

          {/* Admin Section for Detailed Visit Logs */}
          {!user ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-800 dark:bg-slate-900/40">
              <ShieldCheck className="mx-auto h-8 w-8 text-teal-600 dark:text-teal-400" />
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                เข้าสู่ระบบผู้ดูแลเพื่อดูบันทึกประวัติการเข้าชมแบบละเอียด
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-300">
                รายการประวัติย้อนหลัง (วันเวลา อุปกรณ์ ขนาดหน้าจอ และแหล่งที่มา) จำกัดสิทธิ์เฉพาะบัญชีผู้ดูแลเว็บไซต์เพื่อความปลอดภัยของข้อมูล
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                disabled={authLoading}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                เข้าสู่ระบบด้วย Google
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-center dark:border-amber-800/60 dark:bg-amber-950/30">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                บัญชี {user.email} ยังไม่มีสิทธิ์ผู้ดูแลระบบ
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลเว็บไซต์เพื่อดูตารางประวัติการเยี่ยมชมทั้งหมด
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <LogOut className="h-4 w-4" />
                ออกจากระบบ
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Admin toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-white">
                    ผู้ดูแล: {user.email}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>เดสก์ท็อป {deviceBreakdown.desktop}</span>
                  <span aria-hidden="true">·</span>
                  <span>มือถือ {deviceBreakdown.mobile}</span>
                  <span aria-hidden="true">·</span>
                  <span>แท็บเล็ต {deviceBreakdown.tablet}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadData()}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    รีเฟรช
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredLogs.length === 0}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950"
                  >
                    <Download className="h-3.5 w-3.5" />
                    ดาวน์โหลด CSV
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    ออก
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'desktop', 'mobile', 'tablet'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setDeviceFilter(f)}
                    className={`min-h-9 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      deviceFilter === f
                        ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {f === 'all' ? 'ทุกอุปกรณ์' : DEVICE_THAI[f]}
                  </button>
                ))}
              </div>

              {errorMsg && (
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{errorMsg}</p>
              )}

              {/* Logs Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                {loadingLogs ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500 dark:text-slate-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    กำลังโหลดประวัติการเข้าชมล่าสุด...
                  </div>
                ) : filteredLogs.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    ยังไม่มีรายการประวัติการเข้าชมในหมวดหมู่นี้
                  </div>
                ) : (
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900/70 dark:text-slate-300">
                      <tr>
                        <th className="px-4 py-3 font-semibold">วัน-เวลา</th>
                        <th className="px-4 py-3 font-semibold">อุปกรณ์</th>
                        <th className="px-4 py-3 font-semibold">หน้าจอ</th>
                        <th className="px-4 py-3 font-semibold">ชุดเริ่มต้น / ภาค</th>
                        <th className="px-4 py-3 font-semibold">แหล่งที่มา</th>
                        <th className="px-3 py-3 text-right font-semibold">ลบ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {filteredLogs.map((log) => (
                        <tr
                          key={log.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                        >
                          <td className="px-4 py-2.5 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                            {formatDateTimeTh(log.createdAt)}
                          </td>
                          <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                            <span className="inline-flex items-center gap-1.5">
                              {log.deviceType === 'mobile' && <Smartphone className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />}
                              {log.deviceType === 'tablet' && <Tablet className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />}
                              {log.deviceType === 'desktop' && <Monitor className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />}
                              {DEVICE_THAI[log.deviceType] || log.deviceType}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            {log.screenSize}
                          </td>
                          <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                            {log.selectedSize.toUpperCase()} · {REGION_THAI[log.region] || log.region}
                          </td>
                          <td className="max-w-[160px] truncate px-4 py-2.5 font-mono text-slate-600 dark:text-slate-400">
                            {log.referrer}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => void handleDeleteLog(log.id)}
                              aria-label="ลบรายการนี้"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
