export type SolarSizeKey = '3kw' | '5kw' | '10kw';
export type EquipmentTier = 'standard' | 'premium';
export type RegionKey = 'central' | 'north' | 'northeast' | 'south';
export type ApplianceCategory = 'cooling' | 'kitchen' | 'living' | 'ev';

export interface SolarPackage {
  key: SolarSizeKey;
  label: string;
  kw: number;
  panelsStandard: number;
  panelWatt: number;
  roofAreaSqm: number;
  phase: string;
  recommendedFor: string;
  billRangeText: string;
  basePriceStandard: number; // โครงการรัฐอ้างอิง
  basePricePremium: number; // Tier-1 พรีเมียม (N-Type / Hybrid-ready)
  minSubsidyEligible: boolean;
  warrantyPanelYears: number;
  warrantyInverterYears: number;
  inverterReplacementYear: number;
  inverterReplacementCost: number;
}

export interface RegionInfo {
  key: RegionKey;
  name: string;
  peakSunHours: number; // ชั่วโมงแดดเทียบเท่าเฉลี่ยต่อวัน
  note: string;
}

export interface ApplianceItem {
  id: string;
  name: string;
  category: ApplianceCategory;
  iconKey:
    | 'air'
    | 'fridge'
    | 'pump'
    | 'tv'
    | 'pc'
    | 'fan'
    | 'light'
    | 'rice'
    | 'microwave'
    | 'induction'
    | 'heater'
    | 'washer'
    | 'ev'
    | 'router'
    | 'kettle'
    | 'custom';
  watts: number;
  qty: number;
  dayHours: number; // 08:00 - 17:00
  nightHours: number; // 17:00 - 08:00
  isCustom?: boolean;
}

export interface HouseholdPreset {
  id: string;
  label: string;
  description: string;
  recommendedSize: SolarSizeKey;
  items: Record<string, { qty: number; dayHours: number; nightHours: number }>;
}

export const GOVERNMENT_SUBSIDY_THB = 75000;
export const FEED_IN_TARIFF_THB = 2.2; // อัตรารับซื้อไฟส่วนเกินภาคประชาชน 2.20 บาท/หน่วย
export const DEFAULT_ELECTRICITY_TARIFF = 4.18; // ค่าไฟฟ้าเฉลี่ย กฟน./กฟภ. บาท/หน่วย
export const CO2_KG_PER_KWH = 0.4999; // Grid emission factor Thailand (TGO)
export const TREE_CO2_KG_PER_YEAR = 9.5; // ต้นไม้ใหญ่ดูดซับ CO2 เฉลี่ย 9.5 กก./ปี
export const ANNUAL_PANEL_DEGRADATION = 0.0045; // 0.45% ต่อปี (N-Type / Mono Tier-1)
export const ANNUAL_TARIFF_ESCALATION = 0.02; // ประมาณการค่าไฟปรับขึ้นเฉลี่ย 2% ต่อปี
export const SYSTEM_EFFICIENCY_PR = 0.8; // Performance Ratio (อุณหภูมิหลังคาไทย + อินเวอร์เตอร์)

// ค่าความเข้มแสงสัมพัทธ์แต่ละเดือนของประเทศไทย (12 เดือน ม.ค. - ธ.ค.)
export const THAI_MONTHLY_LABELS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export const THAI_MONTHLY_SOLAR_FACTOR = [
  1.02, // ม.ค.
  1.09, // ก.พ.
  1.16, // มี.ค. (แดดแรงสุด)
  1.15, // เม.ย.
  1.04, // พ.ค.
  0.92, // มิ.ย.
  0.90, // ก.ค.
  0.88, // ส.ค.
  0.84, // ก.ย. (ฝนชุกสุด)
  0.91, // ต.ค.
  1.02, // พ.ย.
  1.07, // ธ.ค.
];

export const THAI_MONTHLY_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// สัดส่วนการผลิตไฟโซลาร์รายชั่วโมง (รวมกัน = 1.0) ช่วง 06:00 - 18:00
export const HOURLY_SOLAR_CURVE = [
  0, 0, 0, 0, 0, 0, // 00-05
  0.01, 0.04, 0.08, 0.12, 0.15, 0.16, // 06-11
  0.15, 0.12, 0.09, 0.05, 0.025, 0.005, // 12-17
  0, 0, 0, 0, 0, 0, // 18-23
];

// รูปแบบการใช้ไฟกลางวัน (07:00-17:00) และกลางคืน (17:00-07:00)
export const DAYTIME_LOAD_WEIGHTS = [
  0, 0, 0, 0, 0, 0, 0,
  0.05, 0.08, 0.11, 0.12, 0.12,
  0.12, 0.12, 0.11, 0.09, 0.08,
  0, 0, 0, 0, 0, 0, 0,
];

export const NIGHTTIME_LOAD_WEIGHTS = [
  0.06, 0.05, 0.04, 0.04, 0.04, 0.05, 0.05,
  0, 0, 0, 0, 0,
  0, 0, 0, 0, 0,
  0.08, 0.11, 0.12, 0.11, 0.09, 0.08, 0.08,
];

export const REGIONS: RegionInfo[] = [
  { key: 'central', name: 'ภาคกลาง / กทม. / ตะวันออก', peakSunHours: 4.8, note: 'แดดเฉลี่ย 4.8 ชม./วัน' },
  { key: 'northeast', name: 'ภาคอีสาน', peakSunHours: 5.1, note: 'แดดเฉลี่ย 5.1 ชม./วัน' },
  { key: 'north', name: 'ภาคเหนือ', peakSunHours: 4.7, note: 'แดดเฉลี่ย 4.7 ชม./วัน' },
  { key: 'south', name: 'ภาคใต้', peakSunHours: 4.5, note: 'แดดเฉลี่ย 4.5 ชม./วัน' },
];

export const SOLAR_PACKAGES: Record<SolarSizeKey, SolarPackage> = {
  '3kw': {
    key: '3kw',
    label: '3 kW',
    kw: 3,
    panelsStandard: 6,
    panelWatt: 550,
    roofAreaSqm: 16,
    phase: '1 เฟส',
    recommendedFor: 'บ้านทาวน์โฮมหรือบ้านขนาดเล็ก',
    billRangeText: 'ค่าไฟ 2,000 – 3,800 บาท/เดือน',
    basePriceStandard: 75000,
    basePricePremium: 112000,
    minSubsidyEligible: true,
    warrantyPanelYears: 25,
    warrantyInverterYears: 10,
    inverterReplacementYear: 12,
    inverterReplacementCost: 22000,
  },
  '5kw': {
    key: '5kw',
    label: '5 kW',
    kw: 5,
    panelsStandard: 9,
    panelWatt: 580,
    roofAreaSqm: 24,
    phase: '1 เฟส / 3 เฟส',
    recommendedFor: 'บ้านเดี่ยวขนาดกลาง มีแอร์หลายเครื่อง',
    billRangeText: 'ค่าไฟ 3,800 – 7,000 บาท/เดือน',
    basePriceStandard: 138000,
    basePricePremium: 168000,
    minSubsidyEligible: true,
    warrantyPanelYears: 25,
    warrantyInverterYears: 10,
    inverterReplacementYear: 12,
    inverterReplacementCost: 30000,
  },
  '10kw': {
    key: '10kw',
    label: '10 kW',
    kw: 10,
    panelsStandard: 18,
    panelWatt: 580,
    roofAreaSqm: 48,
    phase: '3 เฟส',
    recommendedFor: 'บ้านใหญ่ โฮมออฟฟิศ หรือบ้านมีรถ EV',
    billRangeText: 'ค่าไฟ 7,500 – 15,000 บาท/เดือน',
    basePriceStandard: 245000,
    basePricePremium: 295000,
    minSubsidyEligible: true,
    warrantyPanelYears: 25,
    warrantyInverterYears: 10,
    inverterReplacementYear: 12,
    inverterReplacementCost: 48000,
  },
};

export const CATEGORY_LABELS: Record<ApplianceCategory | 'all', string> = {
  all: 'ทั้งหมด',
  cooling: 'แอร์และพัดลม',
  kitchen: 'ครัวและน้ำ',
  living: 'ห้องนั่งเล่นและทำงาน',
  ev: 'EV และงานบ้าน',
};

export const DEFAULT_APPLIANCES: ApplianceItem[] = [
  {
    id: 'ac-12000',
    name: 'แอร์ Inverter 12,000 BTU',
    category: 'cooling',
    iconKey: 'air',
    watts: 900,
    qty: 2,
    dayHours: 4,
    nightHours: 6,
  },
  {
    id: 'ac-18000',
    name: 'แอร์ Inverter 18,000 BTU',
    category: 'cooling',
    iconKey: 'air',
    watts: 1400,
    qty: 1,
    dayHours: 3,
    nightHours: 3,
  },
  {
    id: 'fridge',
    name: 'ตู้เย็น 2 ประตู Inverter',
    category: 'kitchen',
    iconKey: 'fridge',
    watts: 120,
    qty: 1,
    dayHours: 10,
    nightHours: 14,
  },
  {
    id: 'water-pump',
    name: 'ปั๊มน้ำอัตโนมัติในบ้าน',
    category: 'kitchen',
    iconKey: 'pump',
    watts: 250,
    qty: 1,
    dayHours: 1,
    nightHours: 1,
  },
  {
    id: 'fan',
    name: 'พัดลมตั้งพื้น / ติดผนัง',
    category: 'cooling',
    iconKey: 'fan',
    watts: 50,
    qty: 3,
    dayHours: 4,
    nightHours: 4,
  },
  {
    id: 'led-lights',
    name: 'หลอดไฟ LED รวมทั้งบ้าน',
    category: 'living',
    iconKey: 'light',
    watts: 15,
    qty: 10,
    dayHours: 1,
    nightHours: 5,
  },
  {
    id: 'tv',
    name: 'สมาร์ททีวี LED 55 นิ้ว',
    category: 'living',
    iconKey: 'tv',
    watts: 130,
    qty: 1,
    dayHours: 2,
    nightHours: 3,
  },
  {
    id: 'computer',
    name: 'คอมพิวเตอร์ / Work from Home',
    category: 'living',
    iconKey: 'pc',
    watts: 220,
    qty: 1,
    dayHours: 6,
    nightHours: 2,
  },
  {
    id: 'router',
    name: 'เราเตอร์ Wi-Fi / กล้องวงจรปิด',
    category: 'living',
    iconKey: 'router',
    watts: 25,
    qty: 1,
    dayHours: 10,
    nightHours: 14,
  },
  {
    id: 'rice-cooker',
    name: 'หม้อหุงข้าวดิจิทัล',
    category: 'kitchen',
    iconKey: 'rice',
    watts: 650,
    qty: 1,
    dayHours: 0.5,
    nightHours: 0.5,
  },
  {
    id: 'microwave',
    name: 'ไมโครเวฟ / หม้อทอดไร้น้ำมัน',
    category: 'kitchen',
    iconKey: 'microwave',
    watts: 1200,
    qty: 1,
    dayHours: 0.4,
    nightHours: 0.3,
  },
  {
    id: 'water-heater',
    name: 'เครื่องทำน้ำอุ่น 3,500W',
    category: 'kitchen',
    iconKey: 'heater',
    watts: 3500,
    qty: 1,
    dayHours: 0.3,
    nightHours: 0.5,
  },
  {
    id: 'washer',
    name: 'เครื่องซักผ้า / อบผ้า',
    category: 'ev',
    iconKey: 'washer',
    watts: 1000,
    qty: 1,
    dayHours: 1.5,
    nightHours: 0,
  },
  {
    id: 'ev-charger',
    name: 'เครื่องชาร์จรถ EV (7kW)',
    category: 'ev',
    iconKey: 'ev',
    watts: 7000,
    qty: 0,
    dayHours: 1.5,
    nightHours: 2,
  },
];

export const HOUSEHOLD_PRESETS: HouseholdPreset[] = [
  {
    id: 'townhome',
    label: 'ทาวน์โฮมเริ่มต้น',
    description: 'แอร์ 1–2 ตัว ค่าไฟราว 2,500–3,500 บ.',
    recommendedSize: '3kw',
    items: {
      'ac-12000': { qty: 2, dayHours: 2, nightHours: 5 },
      'ac-18000': { qty: 0, dayHours: 0, nightHours: 0 },
      fridge: { qty: 1, dayHours: 10, nightHours: 14 },
      'water-pump': { qty: 1, dayHours: 1, nightHours: 1 },
      fan: { qty: 2, dayHours: 4, nightHours: 4 },
      'led-lights': { qty: 8, dayHours: 1, nightHours: 5 },
      tv: { qty: 1, dayHours: 1.5, nightHours: 3 },
      computer: { qty: 1, dayHours: 3, nightHours: 2 },
      router: { qty: 1, dayHours: 10, nightHours: 14 },
      'rice-cooker': { qty: 1, dayHours: 0.4, nightHours: 0.4 },
      microwave: { qty: 1, dayHours: 0.2, nightHours: 0.3 },
      'water-heater': { qty: 1, dayHours: 0.2, nightHours: 0.4 },
      washer: { qty: 1, dayHours: 1, nightHours: 0 },
      'ev-charger': { qty: 0, dayHours: 0, nightHours: 0 },
    },
  },
  {
    id: 'family',
    label: 'บ้านเดี่ยวขนาดกลาง',
    description: 'แอร์ 3 ตัว WFH กลางวัน ค่าไฟราว 5,000–6,500 บ.',
    recommendedSize: '5kw',
    items: {
      'ac-12000': { qty: 2, dayHours: 4, nightHours: 6 },
      'ac-18000': { qty: 1, dayHours: 3, nightHours: 3 },
      fridge: { qty: 1, dayHours: 10, nightHours: 14 },
      'water-pump': { qty: 1, dayHours: 1, nightHours: 1 },
      fan: { qty: 3, dayHours: 4, nightHours: 4 },
      'led-lights': { qty: 10, dayHours: 1, nightHours: 5 },
      tv: { qty: 1, dayHours: 2, nightHours: 3 },
      computer: { qty: 1, dayHours: 6, nightHours: 2 },
      router: { qty: 1, dayHours: 10, nightHours: 14 },
      'rice-cooker': { qty: 1, dayHours: 0.5, nightHours: 0.5 },
      microwave: { qty: 1, dayHours: 0.4, nightHours: 0.3 },
      'water-heater': { qty: 1, dayHours: 0.3, nightHours: 0.5 },
      washer: { qty: 1, dayHours: 1.5, nightHours: 0 },
      'ev-charger': { qty: 0, dayHours: 0, nightHours: 0 },
    },
  },
  {
    id: 'ev-home',
    label: 'บ้านใหญ่ + รถ EV',
    description: 'ใช้ไฟกลางวันสูง ชาร์จ EV ค่าไฟ 9,500+ บ.',
    recommendedSize: '10kw',
    items: {
      'ac-12000': { qty: 3, dayHours: 5, nightHours: 7 },
      'ac-18000': { qty: 2, dayHours: 5, nightHours: 4 },
      fridge: { qty: 2, dayHours: 10, nightHours: 14 },
      'water-pump': { qty: 1, dayHours: 1.5, nightHours: 1 },
      fan: { qty: 4, dayHours: 4, nightHours: 4 },
      'led-lights': { qty: 16, dayHours: 1, nightHours: 6 },
      tv: { qty: 2, dayHours: 2, nightHours: 4 },
      computer: { qty: 2, dayHours: 7, nightHours: 2 },
      router: { qty: 1, dayHours: 10, nightHours: 14 },
      'rice-cooker': { qty: 1, dayHours: 0.5, nightHours: 0.5 },
      microwave: { qty: 1, dayHours: 0.5, nightHours: 0.4 },
      'water-heater': { qty: 2, dayHours: 0.4, nightHours: 0.6 },
      washer: { qty: 1, dayHours: 2, nightHours: 0 },
      'ev-charger': { qty: 1, dayHours: 1.5, nightHours: 1.5 },
    },
  },
];
