export type AppTab = 'trip' | 'ac' | 'log';

export type DrivingModeId = 'city' | 'highway' | 'sport';

export interface DrivingModeSpec {
  id: DrivingModeId;
  title: string;
  subtitle: string;
  rangePer100Pct: number;
  kmPerPercent: number;
  kwhPer100Km: number;
}

export type ChargeType = 'AC' | 'DC';

export interface ChargingRecord {
  id: string;
  date: string; // YYYY-MM-DD
  type: ChargeType;
  station: string;
  startPercent: number;
  endPercent: number;
  energyKwh: number;
  pricePerUnit: number;
  totalCost: number;
  createdAt: number;
}

export interface ChargingDraft {
  id?: string;
  date?: string;
  type: ChargeType;
  station?: string;
  startPercent: number;
  endPercent: number;
  energyKwh: number;
  pricePerUnit?: number;
}

export const VEHICLE_SPECS = {
  modelName: 'JAECOO J6 2WD',
  fullModelName: 'JAECOO J6 2WD (CKD ไทย)',
  batteryType: 'LFP',
  batteryCapacityKwh: 68,
  nedcRangeKm: 455,
  realWorldAvgRangeKm: 370, // อ้างอิง 370 กม./100% (1% = 3.7 กม.)
  acMaxGrossKw: 6.6,
  acNetKw: 6.0, // หัก Charging Loss 10%
  dcMaxKw: 80, // 30-80% ~ 30 นาที
} as const;

export const DRIVING_MODES: DrivingModeSpec[] = [
  {
    id: 'city',
    title: 'ขับในเมือง / รถติด',
    subtitle: 'ความเร็ว 60-90 กม./ชม.',
    rangePer100Pct: 400,
    kmPerPercent: 4.0,
    kwhPer100Km: 17.0,
  },
  {
    id: 'highway',
    title: 'ขับทางไกลปกติ',
    subtitle: 'ความเร็ว 100-110 กม./ชม.',
    rangePer100Pct: 370,
    kmPerPercent: 3.7,
    kwhPer100Km: 18.4,
  },
  {
    id: 'sport',
    title: 'ขับเร็ว / บรรทุก / ขึ้นเขา',
    subtitle: 'ความเร็ว 120+ กม./ชม.',
    rangePer100Pct: 330,
    kmPerPercent: 3.3,
    kwhPer100Km: 20.6,
  },
];

export const DC_RATE_PRESETS = [
  { label: 'Peak (7.70 บ.)', rate: 7.7 },
  { label: 'Peak สูงสุด (7.90 บ.)', rate: 7.9 },
  { label: 'Off-Peak (4.90 บ.)', rate: 4.9 },
  { label: 'Super Off-Peak (4.50 บ.)', rate: 4.5 },
];

export const AC_RATE_PRESETS = [
  { label: 'TOU Off-Peak (2.60 บ.)', rate: 2.6 },
  { label: 'ไฟบ้านปกติ (4.20 บ.)', rate: 4.2 },
  { label: 'TOU Peak (5.80 บ.)', rate: 5.8 },
];

export const STATION_PRESETS: Record<ChargeType, string[]> = {
  AC: ['ชาร์จบ้าน (TOU)', 'ชาร์จบ้าน (มิเตอร์ปกติ)', 'Wallbox คอนโด / ที่ทำงาน'],
  DC: ['PTT EV Station PluZ', 'PEA VOLTA', 'Elexa (EGAT)', 'EA Anywhere', 'Altervim'],
};
