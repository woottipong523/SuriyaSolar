import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { CheckCircle2, Download, FileText, Loader2, Printer, X } from 'lucide-react';
import {
  ApplianceItem,
  RegionInfo,
  SolarSizeKey,
} from '../data/solarData';
import {
  ApplianceSummary,
  formatBaht,
  formatNumber,
  formatPaybackText,
  SolarCalculationResult,
} from '../utils/solarCalculator';

interface PdfReportModalProps {
  open: boolean;
  onClose: () => void;
  result: SolarCalculationResult;
  allResults: Record<SolarSizeKey, SolarCalculationResult>;
  applianceSummary: ApplianceSummary;
  appliances: ApplianceItem[];
  region: RegionInfo;
  tariffRate: number;
  applySubsidy: boolean;
  includeExportFeedIn: boolean;
  loanAnnualRatePct: number;
  loanYears: number;
}

export const PdfReportModal: React.FC<PdfReportModalProps> = ({
  open,
  onClose,
  result,
  allResults,
  applianceSummary,
  appliances,
  region,
  tariffRate,
  applySubsidy,
  includeExportFeedIn,
  loanAnnualRatePct,
  loanYears,
}) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [ownerName, setOwnerName] = useState('');
  const [locationNote, setLocationNote] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'done' | 'error'>('idle');

  if (!open) return null;

  const activeAppliances = appliances.filter(
    (item) => item.qty > 0 && (item.dayHours > 0 || item.nightHours > 0)
  );

  const reportDate = new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    setExportStatus('idle');
    try {
      // Render at high resolution using html-to-image (handles Thai webfont & Tailwind v4 colors cleanly)
      const dataUrl = await toPng(reportRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const contentWidth = pdfWidth - margin * 2;
      const contentHeight = (imgProps.height * contentWidth) / imgProps.width;

      let heightLeft = contentHeight;
      let position = margin;

      pdf.addImage(dataUrl, 'PNG', margin, position, contentWidth, contentHeight, undefined, 'FAST');
      heightLeft -= pageHeight - margin * 2;

      while (heightLeft > 0) {
        position = heightLeft - contentHeight + margin;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', margin, position, contentWidth, contentHeight, undefined, 'FAST');
        heightLeft -= pageHeight - margin * 2;
      }

      const fileName = `SuriyaSolar-Report-${result.packageInfo.key.toUpperCase()}.pdf`;
      pdf.save(fileName);
      setExportStatus('done');
    } catch (err) {
      console.error('PDF export failed:', err);
      setExportStatus('error');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="ส่งออกรายงาน PDF ประเมินความคุ้มค่าโซลาร์เซลล์"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0d2024]">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                ส่งออกรายงานประเมินความคุ้มค่า (PDF)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ขนาด {result.packageInfo.label} · พร้อมตารางอุปกรณ์และจุดคืนทุนครบถ้วน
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

        {/* Controls Bar */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
          <input
            type="text"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="ชื่อเจ้าของบ้าน / ผู้ขอประเมิน (ไม่บังคับ)"
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <input
            type="text"
            value={locationNote}
            onChange={(e) => setLocationNote(e.target.value)}
            placeholder="จังหวัด / พื้นที่ติดตั้ง (ไม่บังคับ)"
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        {/* Printable A4 Preview Area */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6 dark:bg-slate-950/60">
          <div
            ref={reportRef}
            className="print-only-report mx-auto max-w-[760px] rounded-xl bg-white p-7 text-slate-900 shadow-sm sm:p-9"
          >
            {/* PDF Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-teal-600 pb-5">
              <div>
                <p className="text-sm font-semibold text-teal-700">SuriyaSolar · Solar Rooftop Assessment</p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  รายงานประเมินความคุ้มค่าโซลาร์เซลล์บ้านอยู่อาศัย
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  อ้างอิงมาตรการโซลาร์ภาคประชาชน {applySubsidy ? '(หักเงินอุดหนุนรัฐสูงสุด 75,000 บาท)' : '(ราคาเต็มไม่รวมเงินอุดหนุน)'}
                </p>
              </div>
              <div className="text-right text-sm text-slate-600">
                <p>วันที่ออกรายงาน: {reportDate}</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  ขนาดระบบแนะนำ: {result.packageInfo.label}
                </p>
                <p className="text-xs text-slate-500">{region.name}</p>
              </div>
            </div>

            {(ownerName || locationNote) && (
              <div className="mt-4 flex flex-wrap gap-6 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                {ownerName && (
                  <span>
                    <strong className="font-semibold text-slate-900">เจ้าของบ้าน:</strong> {ownerName}
                  </span>
                )}
                {locationNote && (
                  <span>
                    <strong className="font-semibold text-slate-900">พื้นที่ติดตั้ง:</strong> {locationNote}
                  </span>
                )}
              </div>
            )}

            {/* Key KPI Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-teal-50/60 p-3.5">
                <p className="text-xs text-slate-600">ยอดลงทุนสุทธิ</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
                  ฿{formatBaht(result.netCost)}
                </p>
                <p className="text-[11px] text-teal-800">
                  ลดรัฐ ฿{formatBaht(result.subsidyApplied)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-600">ประหยัดต่อเดือน</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-teal-700">
                  ฿{formatBaht(result.avgMonthlyTotalBenefit)}
                </p>
                <p className="text-[11px] text-slate-600">
                  ลดค่าไฟราว {Math.round(result.billReductionPct)}%
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-600">ระยะเวลาคืนทุน</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-cyan-700">
                  {formatPaybackText(result.paybackYearsWithSubsidy)}
                </p>
                <p className="text-[11px] text-slate-600">
                  ไม่หักรัฐ {result.paybackYearsNoSubsidy} ปี
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-600">กำไรสุทธิ 25 ปี</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
                  ฿{formatBaht(result.roi25YearNetWithSubsidy)}
                </p>
                <p className="text-[11px] text-slate-600">
                  หักค่าดูแลแล้ว
                </p>
              </div>
            </div>

            {/* Package Comparison Table */}
            <div className="mt-6">
              <h2 className="mb-2.5 text-base font-bold text-slate-900">
                1. เปรียบเทียบขนาดระบบ 3 kW · 5 kW · 10 kW
              </h2>
              <table className="w-full border-collapse border border-slate-200 text-xs">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 text-left">หัวข้อ</th>
                    <th className="border border-slate-200 px-3 py-2 text-right">3 kW</th>
                    <th className="border border-slate-200 px-3 py-2 text-right">5 kW</th>
                    <th className="border border-slate-200 px-3 py-2 text-right">10 kW</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  <tr>
                    <td className="border border-slate-200 px-3 py-2 font-sans text-slate-700">ราคาติดตั้งเต็ม</td>
                    <td className="border border-slate-200 px-3 py-2 text-right">฿{formatBaht(allResults['3kw'].installPrice)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right">฿{formatBaht(allResults['5kw'].installPrice)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right">฿{formatBaht(allResults['10kw'].installPrice)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 px-3 py-2 font-sans text-slate-700">ยอดจ่ายสุทธิ (หักรัฐ)</td>
                    <td className="border border-slate-200 px-3 py-2 text-right font-semibold text-teal-700">฿{formatBaht(allResults['3kw'].netCost)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right font-semibold text-teal-700">฿{formatBaht(allResults['5kw'].netCost)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right font-semibold text-teal-700">฿{formatBaht(allResults['10kw'].netCost)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 px-3 py-2 font-sans text-slate-700">ประหยัดไฟเฉลี่ย/เดือน</td>
                    <td className="border border-slate-200 px-3 py-2 text-right">฿{formatBaht(allResults['3kw'].avgMonthlyTotalBenefit)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right">฿{formatBaht(allResults['5kw'].avgMonthlyTotalBenefit)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right">฿{formatBaht(allResults['10kw'].avgMonthlyTotalBenefit)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 px-3 py-2 font-sans text-slate-700">ระยะเวลาคืนทุน</td>
                    <td className="border border-slate-200 px-3 py-2 text-right font-sans">{formatPaybackText(allResults['3kw'].paybackYearsWithSubsidy)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right font-sans">{formatPaybackText(allResults['5kw'].paybackYearsWithSubsidy)}</td>
                    <td className="border border-slate-200 px-3 py-2 text-right font-sans">{formatPaybackText(allResults['10kw'].paybackYearsWithSubsidy)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Energy Balance & Loan Summary */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-4 text-xs leading-relaxed">
                <h3 className="mb-2 text-sm font-bold text-slate-900">2. สมดุลพลังงานต่อเดือน</h3>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex justify-between">
                    <span>ใช้ไฟรวมก่อนติดโซลาร์</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatNumber(applianceSummary.monthlyKwh, 0)} หน่วย (฿{formatBaht(applianceSummary.monthlyBillBeforeSolar)})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>ผลิตได้จากโซลาร์เฉลี่ย</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatNumber(result.avgMonthlyGenerationKwh, 0)} หน่วย
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>ใช้เองโดยตรงช่วงกลางวัน</span>
                    <span className="font-mono font-semibold tabular-nums text-teal-700">
                      {formatNumber(result.avgMonthlySelfConsumedKwh, 0)} หน่วย
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>ขายส่วนเกิน ({includeExportFeedIn ? '2.20 บ./หน่วย' : 'ไม่รวม'})</span>
                    <span className="font-mono font-semibold tabular-nums text-cyan-700">
                      {formatNumber(result.avgMonthlyExportedKwh, 0)} หน่วย (฿{formatBaht(result.avgMonthlyExportIncome)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 p-4 text-xs leading-relaxed">
                <h3 className="mb-2 text-sm font-bold text-slate-900">3. ประมาณการสินเชื่อ &amp; สิ่งแวดล้อม</h3>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex justify-between">
                    <span>ค่างวดผ่อน ({loanAnnualRatePct}% / {loanYears} ปี)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      ฿{formatBaht(result.loanMonthlyPayment)}/เดือน
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>เงินสดคงเหลือสุทธิต่อเดือน</span>
                    <span className="font-mono font-semibold tabular-nums text-teal-700">
                      {result.loanNetMonthlyCashflow >= 0 ? '+' : ''}฿{formatBaht(result.loanNetMonthlyCashflow)}/เดือน
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>ลดก๊าซ CO₂ ตลอด 25 ปี</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatNumber(result.co2SavedTon25Years, 1)} ตัน
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>เทียบเท่าปลูกต้นไม้ใหญ่</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatBaht(result.equivalentTrees)} ต้น/ปี
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Appliance Table */}
            <div className="mt-6">
              <h2 className="mb-2.5 text-base font-bold text-slate-900">
                4. รายการเครื่องใช้ไฟฟ้าที่ใช้คำนวณ ({applianceSummary.activeCount} เครื่อง)
              </h2>
              {activeAppliances.length === 0 ? (
                <p className="rounded-lg border border-slate-200 p-3 text-xs text-slate-500">
                  ยังไม่มีรายการเครื่องใช้ไฟฟ้าที่เลือกไว้
                </p>
              ) : (
                <table className="w-full border-collapse border border-slate-200 text-xs">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="border border-slate-200 px-3 py-2 text-left">อุปกรณ์</th>
                      <th className="border border-slate-200 px-2 py-2 text-right">กำลัง (W)</th>
                      <th className="border border-slate-200 px-2 py-2 text-right">จำนวน</th>
                      <th className="border border-slate-200 px-2 py-2 text-right">กลางวัน/คืน (ชม.)</th>
                      <th className="border border-slate-200 px-3 py-2 text-right">หน่วย/เดือน</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeAppliances.map((item) => {
                      const kwh = ((item.watts * item.qty * (item.dayHours + item.nightHours)) / 1000) * 30;
                      return (
                        <tr key={item.id}>
                          <td className="border border-slate-200 px-3 py-1.5 text-slate-800">{item.name}</td>
                          <td className="border border-slate-200 px-2 py-1.5 text-right font-mono tabular-nums">{formatNumber(item.watts)}</td>
                          <td className="border border-slate-200 px-2 py-1.5 text-right font-mono tabular-nums">{item.qty}</td>
                          <td className="border border-slate-200 px-2 py-1.5 text-right font-mono tabular-nums">{item.dayHours} / {item.nightHours}</td>
                          <td className="border border-slate-200 px-3 py-1.5 text-right font-mono tabular-nums">{formatNumber(kwh, 1)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer Assumptions */}
            <p className="mt-6 border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
              หมายเหตุ: ตัวเลขเป็นค่าประมาณการเบื้องต้นสำหรับบ้านอยู่อาศัยที่อัตราค่าไฟเฉลี่ย {tariffRate.toFixed(2)} บาท/หน่วย, แดดเฉลี่ย {region.peakSunHours} ชม./วัน, ประสิทธิภาพระบบ (PR) 80%, อัตราเสื่อมแผง 0.45%/ปี, ค่าไฟฟ้าปรับขึ้น 2%/ปี และกันงบเปลี่ยนอินเวอร์เตอร์ในปีที่ 12 ราคาติดตั้งและวงเงินอุดหนุนจริงขึ้นอยู่กับเงื่อนไขการไฟฟ้าและผู้ติดตั้งที่ได้รับอนุญาต
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="text-sm">
            {exportStatus === 'done' && (
              <span className="inline-flex items-center gap-1.5 font-medium text-teal-700 dark:text-teal-400">
                <CheckCircle2 className="h-4 w-4" />
                ดาวน์โหลดไฟล์ PDF เรียบร้อยแล้ว
              </span>
            )}
            {exportStatus === 'error' && (
              <span className="text-rose-600 dark:text-rose-400">
                ไม่สามารถสร้างไฟล์ PDF ได้ กรุณาลองกดปุ่ม “พิมพ์รายงาน”
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              พิมพ์รายงาน
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังสร้าง PDF...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  ดาวน์โหลด PDF
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
