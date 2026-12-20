import {
  ANNUAL_PANEL_DEGRADATION,
  ANNUAL_TARIFF_ESCALATION,
  ApplianceItem,
  CO2_KG_PER_KWH,
  DAYTIME_LOAD_WEIGHTS,
  FEED_IN_TARIFF_THB,
  GOVERNMENT_SUBSIDY_THB,
  HOURLY_SOLAR_CURVE,
  NIGHTTIME_LOAD_WEIGHTS,
  RegionInfo,
  SolarPackage,
  SYSTEM_EFFICIENCY_PR,
  THAI_MONTHLY_DAYS,
  THAI_MONTHLY_LABELS,
  THAI_MONTHLY_SOLAR_FACTOR,
  TREE_CO2_KG_PER_YEAR,
} from '../data/solarData';

export interface ApplianceSummary {
  dayKwhPerDay: number;
  nightKwhPerDay: number;
  totalKwhPerDay: number;
  monthlyKwh: number;
  monthlyDayKwh: number;
  monthlyNightKwh: number;
  monthlyBillBeforeSolar: number;
  daytimeSharePct: number;
  activeCount: number;
  topConsumers: Array<{ id: string; name: string; monthlyKwh: number; monthlyBaht: number }>;
}

export interface MonthlyBreakdownPoint {
  month: string;
  days: number;
  solarGeneratedKwh: number;
  selfConsumedKwh: number;
  exportedKwh: number;
  gridImportKwh: number;
  billBefore: number;
  billAfter: number;
  exportIncome: number;
  totalSavings: number;
}

export interface YearlyRoiPoint {
  year: number;
  label: string;
  annualSavings: number;
  cumulativeWithSubsidy: number;
  cumulativeNoSubsidy: number;
  maintenanceCost: number;
}

export interface HourlyProfilePoint {
  hour: string;
  solarKw: number;
  loadKw: number;
  selfUseKw: number;
}

export interface SolarCalculationResult {
  packageInfo: SolarPackage;
  installPrice: number;
  subsidyApplied: number;
  netCost: number;
  annualGenerationKwh: number;
  avgMonthlyGenerationKwh: number;
  avgMonthlySelfConsumedKwh: number;
  avgMonthlyExportedKwh: number;
  avgMonthlyBillSavings: number;
  avgMonthlyExportIncome: number;
  avgMonthlyTotalBenefit: number;
  annualFirstYearBenefit: number;
  avgBillAfterSolar: number;
  billReductionPct: number;
  paybackYearsWithSubsidy: number; // 0 = คืนทุนทันที
  paybackYearsNoSubsidy: number;
  roi25YearNetWithSubsidy: number;
  roi25YearNetNoSubsidy: number;
  co2SavedTonPerYear: number;
  co2SavedTon25Years: number;
  equivalentTrees: number;
  monthlyData: MonthlyBreakdownPoint[];
  yearlyRoi: YearlyRoiPoint[];
  hourlyProfile: HourlyProfilePoint[];
  // Loan metrics
  loanMonthlyPayment: number;
  loanNetMonthlyCashflow: number;
  loanTotalInterest: number;
}

export function calculateApplianceSummary(
  appliances: ApplianceItem[],
  tariffRate: number
): ApplianceSummary {
  let dayKwhPerDay = 0;
  let nightKwhPerDay = 0;
  let activeCount = 0;
  const consumers: Array<{ id: string; name: string; monthlyKwh: number; monthlyBaht: number }> = [];

  for (const item of appliances) {
    if (item.qty <= 0 || (item.dayHours <= 0 && item.nightHours <= 0)) continue;
    activeCount += item.qty;
    const dKwh = (item.watts * item.qty * item.dayHours) / 1000;
    const nKwh = (item.watts * item.qty * item.nightHours) / 1000;
    dayKwhPerDay += dKwh;
    nightKwhPerDay += nKwh;

    const itemMonthlyKwh = (dKwh + nKwh) * 30;
    consumers.push({
      id: item.id,
      name: item.name,
      monthlyKwh: itemMonthlyKwh,
      monthlyBaht: itemMonthlyKwh * tariffRate,
    });
  }

  consumers.sort((a, b) => b.monthlyKwh - a.monthlyKwh);

  const totalKwhPerDay = dayKwhPerDay + nightKwhPerDay;
  const monthlyDayKwh = dayKwhPerDay * 30;
  const monthlyNightKwh = nightKwhPerDay * 30;
  const monthlyKwh = totalKwhPerDay * 30;
  const monthlyBillBeforeSolar = monthlyKwh * tariffRate;
  const daytimeSharePct = totalKwhPerDay > 0 ? (dayKwhPerDay / totalKwhPerDay) * 100 : 0;

  return {
    dayKwhPerDay,
    nightKwhPerDay,
    totalKwhPerDay,
    monthlyKwh,
    monthlyDayKwh,
    monthlyNightKwh,
    monthlyBillBeforeSolar,
    daytimeSharePct,
    activeCount,
    topConsumers: consumers.slice(0, 5),
  };
}

export function calculateSolarROI(params: {
  pkg: SolarPackage;
  region: RegionInfo;
  tariffRate: number;
  appliances: ApplianceSummary;
  installPrice: number;
  applySubsidy: boolean;
  includeExportFeedIn: boolean;
  loanAnnualRatePct: number;
  loanYears: number;
}): SolarCalculationResult {
  const {
    pkg,
    region,
    tariffRate,
    appliances,
    installPrice,
    applySubsidy,
    includeExportFeedIn,
    loanAnnualRatePct,
    loanYears,
  } = params;

  const subsidyApplied = applySubsidy && pkg.minSubsidyEligible ? Math.min(GOVERNMENT_SUBSIDY_THB, installPrice) : 0;
  const netCost = Math.max(0, installPrice - subsidyApplied);

  // Average daily solar kWh output before seasonal factor
  const baseDailyGenKwh = pkg.kw * region.peakSunHours * SYSTEM_EFFICIENCY_PR;

  // Compute hourly profile on an average sunny day to determine realistic self-consumption ratio
  const hourlyProfile: HourlyProfilePoint[] = [];
  let dailySelfUseSum = 0;
  let dailyGenSum = 0;
  for (let h = 0; h < 24; h++) {
    const solarKw = baseDailyGenKwh * HOURLY_SOLAR_CURVE[h];
    const loadKw =
      appliances.dayKwhPerDay * DAYTIME_LOAD_WEIGHTS[h] +
      appliances.nightKwhPerDay * NIGHTTIME_LOAD_WEIGHTS[h];
    const selfUseKw = Math.min(solarKw, loadKw);
    dailySelfUseSum += selfUseKw;
    dailyGenSum += solarKw;
    hourlyProfile.push({
      hour: `${String(h).padStart(2, '0')}:00`,
      solarKw: Number(solarKw.toFixed(2)),
      loadKw: Number(loadKw.toFixed(2)),
      selfUseKw: Number(selfUseKw.toFixed(2)),
    });
  }

  const baseSelfUseRatio = dailyGenSum > 0 ? dailySelfUseSum / dailyGenSum : 0;

  // Monthly seasonal calculation
  const monthlyData: MonthlyBreakdownPoint[] = [];
  let annualGenerationKwh = 0;
  let annualSelfConsumedKwh = 0;
  let annualExportedKwh = 0;
  let annualBillSavings = 0;
  let annualExportIncome = 0;
  let annualBillBefore = 0;

  for (let m = 0; m < 12; m++) {
    const days = THAI_MONTHLY_DAYS[m];
    const solarGeneratedKwh = baseDailyGenKwh * days * THAI_MONTHLY_SOLAR_FACTOR[m];
    const monthDayLoadKwh = appliances.dayKwhPerDay * days;
    const monthTotalLoadKwh = appliances.totalKwhPerDay * days;

    // Realistic self-consumption clamped to daytime load
    const rawSelfConsumed = solarGeneratedKwh * baseSelfUseRatio;
    const selfConsumedKwh = Math.min(rawSelfConsumed, monthDayLoadKwh, solarGeneratedKwh);
    const exportedKwh = Math.max(0, solarGeneratedKwh - selfConsumedKwh);
    const gridImportKwh = Math.max(0, monthTotalLoadKwh - selfConsumedKwh);

    const billBefore = monthTotalLoadKwh * tariffRate;
    const billAfter = gridImportKwh * tariffRate;
    const billSaved = billBefore - billAfter;
    const exportIncome = includeExportFeedIn ? exportedKwh * FEED_IN_TARIFF_THB : 0;
    const totalSavings = billSaved + exportIncome;

    annualGenerationKwh += solarGeneratedKwh;
    annualSelfConsumedKwh += selfConsumedKwh;
    annualExportedKwh += exportedKwh;
    annualBillSavings += billSaved;
    annualExportIncome += exportIncome;
    annualBillBefore += billBefore;

    monthlyData.push({
      month: THAI_MONTHLY_LABELS[m],
      days,
      solarGeneratedKwh: Math.round(solarGeneratedKwh),
      selfConsumedKwh: Math.round(selfConsumedKwh),
      exportedKwh: Math.round(exportedKwh),
      gridImportKwh: Math.round(gridImportKwh),
      billBefore: Math.round(billBefore),
      billAfter: Math.round(billAfter),
      exportIncome: Math.round(exportIncome),
      totalSavings: Math.round(totalSavings),
    });
  }

  const annualFirstYearBenefit = annualBillSavings + annualExportIncome;
  const avgMonthlyGenerationKwh = annualGenerationKwh / 12;
  const avgMonthlySelfConsumedKwh = annualSelfConsumedKwh / 12;
  const avgMonthlyExportedKwh = annualExportedKwh / 12;
  const avgMonthlyBillSavings = annualBillSavings / 12;
  const avgMonthlyExportIncome = annualExportIncome / 12;
  const avgMonthlyTotalBenefit = annualFirstYearBenefit / 12;
  const avgBillAfterSolar = Math.max(0, (annualBillBefore - annualBillSavings) / 12);
  const billReductionPct =
    annualBillBefore > 0 ? Math.min(100, ((annualBillSavings + annualExportIncome) / annualBillBefore) * 100) : 0;

  // 25-year ROI projection with panel degradation, 2% tariff escalation, and year-12 inverter replacement
  const yearlyRoi: YearlyRoiPoint[] = [
    {
      year: 0,
      label: 'ปีที่ 0',
      annualSavings: 0,
      cumulativeWithSubsidy: Math.round(-netCost),
      cumulativeNoSubsidy: Math.round(-installPrice),
      maintenanceCost: 0,
    },
  ];

  let cumWithSubsidy = -netCost;
  let cumNoSubsidy = -installPrice;
  let paybackYearsWithSubsidy = netCost === 0 ? 0 : 25;
  let paybackYearsNoSubsidy = installPrice === 0 ? 0 : 25;
  let foundWithSub = netCost === 0;
  let foundNoSub = installPrice === 0;

  for (let y = 1; y <= 25; y++) {
    const degradationFactor = Math.pow(1 - ANNUAL_PANEL_DEGRADATION, y - 1);
    const tariffFactor = Math.pow(1 + ANNUAL_TARIFF_ESCALATION, y - 1);
    const yearSavings =
      annualBillSavings * degradationFactor * tariffFactor +
      annualExportIncome * degradationFactor;
    const maintenanceCost = y === pkg.inverterReplacementYear ? pkg.inverterReplacementCost : 1000; // ล้างแผง/ตรวจเช็ครายปี 1,000 บาท

    const prevWithSub = cumWithSubsidy;
    const prevNoSub = cumNoSubsidy;
    const netYearCash = yearSavings - maintenanceCost;

    cumWithSubsidy += netYearCash;
    cumNoSubsidy += netYearCash;

    if (!foundWithSub && prevWithSub < 0 && cumWithSubsidy >= 0 && netYearCash > 0) {
      paybackYearsWithSubsidy = y - 1 + Math.abs(prevWithSub) / netYearCash;
      foundWithSub = true;
    }
    if (!foundNoSub && prevNoSub < 0 && cumNoSubsidy >= 0 && netYearCash > 0) {
      paybackYearsNoSubsidy = y - 1 + Math.abs(prevNoSub) / netYearCash;
      foundNoSub = true;
    }

    yearlyRoi.push({
      year: y,
      label: `ปี ${y}`,
      annualSavings: Math.round(yearSavings),
      cumulativeWithSubsidy: Math.round(cumWithSubsidy),
      cumulativeNoSubsidy: Math.round(cumNoSubsidy),
      maintenanceCost: Math.round(maintenanceCost),
    });
  }

  // If net savings never reaches break-even in 25 years, approximate simple payback
  if (!foundWithSub && annualFirstYearBenefit > 0) {
    paybackYearsWithSubsidy = netCost / annualFirstYearBenefit;
  }
  if (!foundNoSub && annualFirstYearBenefit > 0) {
    paybackYearsNoSubsidy = installPrice / annualFirstYearBenefit;
  }

  // Environmental impact
  const co2SavedTonPerYear = (annualGenerationKwh * CO2_KG_PER_KWH) / 1000;
  const co2SavedTon25Years = co2SavedTonPerYear * 25 * 0.945; // average degradation over 25 years
  const equivalentTrees = Math.round((co2SavedTonPerYear * 1000) / TREE_CO2_KG_PER_YEAR);

  // Low-interest loan calculation (amortizing loan formula)
  let loanMonthlyPayment = 0;
  let loanTotalInterest = 0;
  if (netCost > 0 && loanYears > 0) {
    const n = loanYears * 12;
    const r = loanAnnualRatePct / 100 / 12;
    if (r === 0) {
      loanMonthlyPayment = netCost / n;
      loanTotalInterest = 0;
    } else {
      loanMonthlyPayment = (netCost * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
      loanTotalInterest = loanMonthlyPayment * n - netCost;
    }
  }
  const loanNetMonthlyCashflow = avgMonthlyTotalBenefit - loanMonthlyPayment;

  return {
    packageInfo: pkg,
    installPrice,
    subsidyApplied,
    netCost,
    annualGenerationKwh: Math.round(annualGenerationKwh),
    avgMonthlyGenerationKwh: Math.round(avgMonthlyGenerationKwh),
    avgMonthlySelfConsumedKwh: Math.round(avgMonthlySelfConsumedKwh),
    avgMonthlyExportedKwh: Math.round(avgMonthlyExportedKwh),
    avgMonthlyBillSavings: Math.round(avgMonthlyBillSavings),
    avgMonthlyExportIncome: Math.round(avgMonthlyExportIncome),
    avgMonthlyTotalBenefit: Math.round(avgMonthlyTotalBenefit),
    annualFirstYearBenefit: Math.round(annualFirstYearBenefit),
    avgBillAfterSolar: Math.round(avgBillAfterSolar),
    billReductionPct,
    paybackYearsWithSubsidy: Number(paybackYearsWithSubsidy.toFixed(1)),
    paybackYearsNoSubsidy: Number(paybackYearsNoSubsidy.toFixed(1)),
    roi25YearNetWithSubsidy: Math.round(cumWithSubsidy),
    roi25YearNetNoSubsidy: Math.round(cumNoSubsidy),
    co2SavedTonPerYear: Number(co2SavedTonPerYear.toFixed(2)),
    co2SavedTon25Years: Number(co2SavedTon25Years.toFixed(1)),
    equivalentTrees,
    monthlyData,
    yearlyRoi,
    hourlyProfile,
    loanMonthlyPayment: Math.round(loanMonthlyPayment),
    loanNetMonthlyCashflow: Math.round(loanNetMonthlyCashflow),
    loanTotalInterest: Math.round(loanTotalInterest),
  };
}

export function formatBaht(value: number): string {
  return new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 }).format(Math.round(value));
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPaybackText(years: number): string {
  if (years <= 0) return 'คืนทุนทันที';
  const wholeYears = Math.floor(years);
  const months = Math.round((years - wholeYears) * 12);
  if (months === 12) return `${wholeYears + 1} ปี`;
  if (wholeYears === 0) return `${months} เดือน`;
  if (months === 0) return `${wholeYears} ปี`;
  return `${wholeYears} ปี ${months} เดือน`;
}
