import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ChargeType,
  ChargingDraft,
  ChargingRecord,
  VEHICLE_SPECS,
} from '../types/ev';
import { getRecordCostPerKm, getTodayIsoDate } from '../utils/calculations';

interface ChargingLogModalProps {
  isOpen: boolean;
  initialDraft: ChargingDraft | null;
  onClose: () => void;
  onSave: (record: Omit<ChargingRecord, 'id' | 'createdAt'>, existingId?: string) => void;
}

export const ChargingLogModal: React.FC<ChargingLogModalProps> = ({
  isOpen,
  initialDraft,
  onClose,
  onSave,
}) => {
  const [date, setDate] = useState<string>(getTodayIsoDate());
  const [type, setType] = useState<ChargeType>('DC');
  const [station, setStation] = useState<string>('PTT EV Station PluZ');
  const [startPercent, setStartPercent] = useState<number>(30);
  const [endPercent, setEndPercent] = useState<number>(80);
  const [energyKwh, setEnergyKwh] = useState<number>(34.0);
  const [kwhManualEdited, setKwhManualEdited] = useState<boolean>(false);
  const [pricePerUnit, setPricePerUnit] = useState<number>(7.7);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (initialDraft) {
      setDate(initialDraft.date ?? getTodayIsoDate());
      setType(initialDraft.type);
      setStation(
        initialDraft.station ??
          (initialDraft.type === 'DC' ? 'PTT EV Station PluZ' : 'ชาร์จบ้าน (TOU)')
      );
      setStartPercent(initialDraft.startPercent);
      setEndPercent(initialDraft.endPercent);
      setEnergyKwh(initialDraft.energyKwh);
      setKwhManualEdited(Boolean(initialDraft.id || initialDraft.energyKwh > 0));
      setPricePerUnit(
        initialDraft.pricePerUnit ?? (initialDraft.type === 'DC' ? 7.7 : 2.6)
      );
    } else {
      setDate(getTodayIsoDate());
      setType('DC');
      setStation('PTT EV Station PluZ');
      setStartPercent(30);
      setEndPercent(80);
      setEnergyKwh(34.0);
      setKwhManualEdited(false);
      setPricePerUnit(7.7);
    }
  }, [isOpen, initialDraft]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialDraft?.id);

  const autoComputeKwh = (start: number, end: number, chargeType: ChargeType) => {
    const delta = Math.max(0, end - start);
    const netKwh = (delta / 100) * VEHICLE_SPECS.batteryCapacityKwh;
    // สำหรับ AC ชาร์จบ้าน มิเตอร์หน้าตู้มักรวม Loss ~10% หากยังไม่แก้ไขเองให้แสดงเป็นค่าพลังงานสุทธิเริ่มต้นที่ชัดเจน
    const computed = chargeType === 'AC' ? netKwh : netKwh;
    return Math.round(computed * 100) / 100;
  };

  const handleTypeChange = (nextType: ChargeType) => {
    setType(nextType);
    if (!isEditing) {
      setStation(nextType === 'DC' ? 'PTT EV Station PluZ' : 'ชาร์จบ้าน (TOU)');
      setPricePerUnit(nextType === 'DC' ? 7.7 : 2.6);
    }
    if (!kwhManualEdited) {
      setEnergyKwh(autoComputeKwh(startPercent, endPercent, nextType));
    }
  };

  const handlePercentChange = (nextStart: number, nextEnd: number) => {
    const safeStart = Math.min(100, Math.max(0, nextStart));
    const safeEnd = Math.min(100, Math.max(0, nextEnd));
    setStartPercent(safeStart);
    setEndPercent(safeEnd);
    if (!kwhManualEdited && safeEnd >= safeStart) {
      setEnergyKwh(autoComputeKwh(safeStart, safeEnd, type));
    }
  };

  const totalCost = Math.round(Math.max(0, energyKwh) * Math.max(0, pricePerUnit) * 100) / 100;

  const previewCostPerKm = getRecordCostPerKm({
    id: 'preview',
    date,
    type,
    station,
    startPercent,
    endPercent,
    energyKwh,
    pricePerUnit,
    totalCost,
    createdAt: Date.now(),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (endPercent < startPercent) {
      setErrorMsg('เปอร์เซ็นต์แบตสิ้นสุดต้องมากกว่าหรือเท่ากับแบตเริ่มต้น');
      return;
    }
    if (energyKwh <= 0) {
      setErrorMsg('กรุณาระบุจำนวนหน่วยพลังงาน (kWh) ที่มากกว่า 0');
      return;
    }
    if (pricePerUnit < 0) {
      setErrorMsg('ราคาต่อหน่วยต้องไม่ติดลบ');
      return;
    }

    onSave(
      {
        date,
        type,
        station: station.trim() || (type === 'DC' ? 'สถานีชาร์จ DC' : 'ชาร์จบ้าน AC'),
        startPercent,
        endPercent,
        energyKwh: Math.round(energyKwh * 100) / 100,
        pricePerUnit: Math.round(pricePerUnit * 100) / 100,
        totalCost,
      },
      initialDraft?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <h2 id="modal-title" className="text-lg font-bold text-slate-900">
            {isEditing ? 'แก้ไขรายการบันทึกการชาร์จ' : 'บันทึกการชาร์จไฟใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Type & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-800">ประเภทการชาร์จ</label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => handleTypeChange('AC')}
                  className={`h-9 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    type === 'AC'
                      ? 'bg-white text-[#0066FF] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  AC ชาร์จบ้าน
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('DC')}
                  className={`h-9 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    type === 'DC'
                      ? 'bg-white text-amber-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  DC ชาร์จด่วน
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="log-date" className="block text-sm font-semibold text-slate-800">
                วันที่ชาร์จ
              </label>
              <input
                id="log-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Battery Start -> End % */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="log-start-pct" className="block text-sm font-semibold text-slate-800">
                แบตเริ่มต้น (%)
              </label>
              <input
                id="log-start-pct"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                value={startPercent}
                onChange={(e) => handlePercentChange(parseFloat(e.target.value) || 0, endPercent)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="log-end-pct" className="block text-sm font-semibold text-slate-800">
                แบตสิ้นสุด (%)
              </label>
              <input
                id="log-end-pct"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                value={endPercent}
                onChange={(e) => handlePercentChange(startPercent, parseFloat(e.target.value) || 0)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Energy & Price per unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="log-kwh" className="text-sm font-semibold text-slate-800">
                  พลังงานที่เติม (kWh)
                </label>
                {kwhManualEdited && (
                  <button
                    type="button"
                    onClick={() => {
                      setKwhManualEdited(false);
                      setEnergyKwh(autoComputeKwh(startPercent, endPercent, type));
                    }}
                    className="text-xs font-medium text-[#0066FF] hover:underline cursor-pointer"
                  >
                    คำนวณอัตโนมัติ
                  </button>
                )}
              </div>
              <input
                id="log-kwh"
                type="number"
                inputMode="decimal"
                step="0.01"
                min={0}
                value={energyKwh === 0 ? '' : energyKwh}
                onChange={(e) => {
                  setKwhManualEdited(true);
                  setEnergyKwh(parseFloat(e.target.value) || 0);
                }}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="log-price" className="block text-sm font-semibold text-slate-800">
                ราคาต่อหน่วย (บาท/kWh)
              </label>
              <input
                id="log-price"
                type="number"
                inputMode="decimal"
                step="0.01"
                min={0}
                value={pricePerUnit}
                onChange={(e) => setPricePerUnit(parseFloat(e.target.value) || 0)}
                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Live Calculation Summary */}
          <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">ค่าใช้จ่ายครั้งนี้</div>
              <div className="text-2xl font-bold text-[#0066FF] tabular-nums">
                {totalCost.toLocaleString('th-TH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                บาท
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">ต้นทุนเฉลี่ย (อ้างอิง 370 กม./100%)</div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {previewCostPerKm.toFixed(2)} บาท/กม.
              </div>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {errorMsg}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-[#0066FF] text-sm font-semibold text-white hover:bg-[#0052CC] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEditing ? 'บันทึกการแก้ไข' : 'บันทึกรายการ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
