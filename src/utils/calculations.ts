import {
  ChargingRecord,
  DRIVING_MODES,
  DrivingModeId,
  VEHICLE_SPECS,
} from '../types/ev';

export interface TripCalculationResult {
  totalDistanceKm: number;
  usedPercent: number;
  usedKwh: number;
  remainingPercent: number;
  remainingKwh: number;
  remainingRangeKm: number;
  safeStopDistanceKm: number; // ระยะทางที่วิ่งได้ก่อนแบตแตะ 20%
  maxRangeFromStartKm: number; // ระยะทางสูงสุดที่วิ่งได้จากแบตเริ่มต้นจน 0%
  deficitPercentToSafe: number; // % ที่ต้องชาร์จเพิ่มเพื่อให้ถึงปลายทางโดยเหลือ >= 20%
  recommendedChargeMinutesDc: number; // เวลาชาร์จ DC โดยประมาณสำหรับส่วนที่ขาด
  status: 'safe' | 'warning' | 'critical';
}

export function calculateTrip(
  distanceKm: number,
  isRoundTrip: boolean,
  startPercent: number,
  modeId: DrivingModeId
): TripCalculationResult {
  const mode = DRIVING_MODES.find((m) => m.id === modeId) ?? DRIVING_MODES[1];
  const cleanDistance = Math.max(0, Number.isFinite(distanceKm) ? distanceKm : 0);
  const cleanStart = Math.min(100, Math.max(0, Number.isFinite(startPercent) ? startPercent : 0));

  const totalDistanceKm = isRoundTrip ? cleanDistance * 2 : cleanDistance;
  const usedPercentRaw = totalDistanceKm / mode.kmPerPercent;
  const usedPercent = Math.round(usedPercentRaw * 10) / 10;
  const usedKwh = Math.round(((usedPercentRaw / 100) * VEHICLE_SPECS.batteryCapacityKwh) * 10) / 10;

  const remainingPercentRaw = cleanStart - usedPercentRaw;
  const remainingPercent = Math.round(remainingPercentRaw * 10) / 10;
  const remainingKwh = Math.max(
    0,
    Math.round(((remainingPercentRaw / 100) * VEHICLE_SPECS.batteryCapacityKwh) * 10) / 10
  );
  const remainingRangeKm = Math.max(0, Math.round(remainingPercentRaw * mode.kmPerPercent));

  const safeStopDistanceKm = Math.max(0, Math.round((cleanStart - 20) * mode.kmPerPercent));
  const maxRangeFromStartKm = Math.max(0, Math.round(cleanStart * mode.kmPerPercent));

  let status: 'safe' | 'warning' | 'critical' = 'safe';
  if (remainingPercentRaw <= 0) {
    status = 'critical';
  } else if (remainingPercentRaw < 20) {
    status = 'warning';
  }

  // เปอร์เซ็นต์ที่ต้องเติมเพิ่มเพื่อให้ถึงจุดหมายแล้วเหลืออย่างน้อย 20%
  const deficitPercentToSafe =
    remainingPercentRaw < 20 ? Math.ceil(20 - remainingPercentRaw) : 0;
  // DC 80 kW ช่วง 30-80% (50%) ใช้ ~30 นาที => เฉลี่ย ~0.6 นาทีต่อ 1% (หรือคำนวณจาก 68 kWh / 65 kW เฉลี่ย)
  const recommendedChargeMinutesDc = Math.max(
    10,
    Math.round(deficitPercentToSafe * 0.65)
  );

  return {
    totalDistanceKm,
    usedPercent,
    usedKwh,
    remainingPercent,
    remainingKwh,
    remainingRangeKm,
    safeStopDistanceKm,
    maxRangeFromStartKm,
    deficitPercentToSafe,
    recommendedChargeMinutesDc,
    status,
  };
}

export interface AcChargeCalculationResult {
  deltaPercent: number;
  existingKwh: number;
  energyNeededKwh: number;
  totalMinutes: number;
  hours: number;
  minutes: number;
  finishTimeText: string;
  dayOffset: number;
  startTimeDisplay: string;
}

export function calculateAcCharge(
  startPercent: number,
  targetPercent: number,
  netPowerKw: number,
  startTimeStr: string
): AcChargeCalculationResult {
  const safeStart = Math.min(100, Math.max(0, Number.isFinite(startPercent) ? startPercent : 0));
  const safeTarget = Math.min(100, Math.max(safeStart, Number.isFinite(targetPercent) ? targetPercent : safeStart));
  const safePower = Math.max(0.5, Number.isFinite(netPowerKw) ? netPowerKw : VEHICLE_SPECS.acNetKw);

  const deltaPercent = Math.round((safeTarget - safeStart) * 10) / 10;
  const existingKwh = (safeStart / 100) * VEHICLE_SPECS.batteryCapacityKwh;
  const energyNeededKwh = (deltaPercent / 100) * VEHICLE_SPECS.batteryCapacityKwh;

  const totalMinutes = Math.round((energyNeededKwh / safePower) * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const [hhRaw, mmRaw] = (startTimeStr || '22:00').split(':').map((v) => parseInt(v, 10));
  const startH = Number.isFinite(hhRaw) ? hhRaw : 22;
  const startM = Number.isFinite(mmRaw) ? mmRaw : 0;

  const startTotalMinutes = startH * 60 + startM;
  const finishTotalMinutes = startTotalMinutes + totalMinutes;
  const dayOffset = Math.floor(finishTotalMinutes / (24 * 60));
  const finishModMinutes = ((finishTotalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const finishH = Math.floor(finishModMinutes / 60);
  const finishM = finishModMinutes % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const startTimeDisplay = `${pad(startH)}:${pad(startM)} น.`;
  const finishTimeText = `${pad(finishH)}:${pad(finishM)} น.`;

  return {
    deltaPercent,
    existingKwh,
    energyNeededKwh,
    totalMinutes,
    hours,
    minutes,
    finishTimeText,
    dayOffset,
    startTimeDisplay,
  };
}

const THAI_MONTHS_SHORT = [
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

export function formatThaiDate(isoDate: string): string {
  const parts = isoDate.split('-').map((n) => parseInt(n, 10));
  if (parts.length !== 3 || parts.some(isNaN)) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const thaiMonth = THAI_MONTHS_SHORT[month - 1] ?? '';
  const beYear = year + 543;
  return `${day} ${thaiMonth} ${beYear}`;
}

export function getRecordRangeEquivalentKm(record: Pick<ChargingRecord, 'startPercent' | 'endPercent' | 'energyKwh'>): number {
  const pctAdded = record.endPercent - record.startPercent;
  if (pctAdded > 0) {
    return pctAdded * (VEHICLE_SPECS.realWorldAvgRangeKm / 100);
  }
  return (record.energyKwh / VEHICLE_SPECS.batteryCapacityKwh) * VEHICLE_SPECS.realWorldAvgRangeKm;
}

export function getRecordCostPerKm(record: ChargingRecord): number {
  const km = getRecordRangeEquivalentKm(record);
  if (km <= 0) return 0;
  return record.totalCost / km;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
