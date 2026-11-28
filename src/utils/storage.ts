import { ChargingRecord } from '../types/ev';

const STORAGE_KEY = 'jaecoo_j6_charging_logs_v1';

const INITIAL_SAMPLE_RECORDS: ChargingRecord[] = [
  {
    id: 'sample-2',
    date: '2026-11-26',
    type: 'DC',
    station: 'PTT EV Station PluZ',
    startPercent: 28,
    endPercent: 80,
    energyKwh: 35.4,
    pricePerUnit: 7.7,
    totalCost: 272.58,
    createdAt: 1795651200000,
  },
  {
    id: 'sample-1',
    date: '2026-11-24',
    type: 'AC',
    station: 'ชาร์จบ้าน (TOU)',
    startPercent: 24,
    endPercent: 100,
    energyKwh: 56.8,
    pricePerUnit: 2.6,
    totalCost: 147.68,
    createdAt: 1795478400000,
  },
];

export function loadChargingRecords(): ChargingRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_RECORDS));
      return INITIAL_SAMPLE_RECORDS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch {
    return [];
  }
}

export function saveChargingRecords(records: ChargingRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
