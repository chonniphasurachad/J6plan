import React, { useState } from 'react';
import { Clock, PlugZap, Plus } from 'lucide-react';
import { ChargingDraft, VEHICLE_SPECS } from '../types/ev';
import { calculateAcCharge, getCurrentTimeHHMM } from '../utils/calculations';

interface AcCalculatorTabProps {
  onSaveToLog: (draft: ChargingDraft) => void;
}

const CUSTOM_KW_PRESETS = [
  { label: '2.2 kW (ปลั๊กบ้าน 10A)', kw: 2.2 },
  { label: '3.5 kW (ปลั๊กพ่วง 16A)', kw: 3.5 },
  { label: '6.0 kW (สุทธิ Wallbox)', kw: 6.0 },
];

export const AcCalculatorTab: React.FC<AcCalculatorTabProps> = ({ onSaveToLog }) => {
  const [startPercent, setStartPercent] = useState<number>(20);
  const [targetPercent, setTargetPercent] = useState<number>(100);
  const [chargerMode, setChargerMode] = useState<'wallbox' | 'custom'>('wallbox');
  const [customKw, setCustomKw] = useState<number>(3.5);
  const [startTime, setStartTime] = useState<string>('22:00');

  const effectiveNetKw =
    chargerMode === 'wallbox'
      ? VEHICLE_SPECS.acNetKw
      : Math.max(0.5, Number.isFinite(customKw) ? customKw : 3.5);

  const result = calculateAcCharge(startPercent, targetPercent, effectiveNetKw, startTime);

  const handleStartChange = (val: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(val)));
    setStartPercent(clamped);
    if (clamped > targetPercent) {
      setTargetPercent(clamped);
    }
  };

  const handleTargetChange = (val: number) => {
    const clamped = Math.min(100, Math.max(startPercent, Math.round(val)));
    setTargetPercent(clamped);
  };

  const handleCustomKwChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      setCustomKw(0);
      return;
    }
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      setCustomKw(Math.min(22, Math.max(0, parsed)));
    }
  };

  const startSliderBg = `linear-gradient(to right, #0066FF 0%, #0066FF ${startPercent}%, #E2E8F0 ${startPercent}%, #E2E8F0 100%)`;
  const targetSliderBg = `linear-gradient(to right, #0066FF 0%, #0066FF ${targetPercent}%, #E2E8F0 ${targetPercent}%, #E2E8F0 100%)`;

  const daySuffix =
    result.dayOffset === 0
      ? ''
      : result.dayOffset === 1
      ? ' (วันถัดไป)'
      : ` (+${result.dayOffset} วัน)`;

  const handleRecordClick = () => {
    onSaveToLog({
      type: 'AC',
      station: chargerMode === 'wallbox' ? 'ชาร์จบ้าน (TOU)' : 'ชาร์จบ้าน (สายพกพา)',
      startPercent,
      endPercent: targetPercent,
      energyKwh: Math.round(result.energyNeededKwh * 100) / 100,
      pricePerUnit: 2.6,
    });
  };

  return (
    <section aria-labelledby="ac-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <h1
          id="ac-heading"
          className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 text-balance"
        >
          คำนวณเวลาชาร์จไฟบ้านแบบ AC
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 tabular-nums whitespace-nowrap">
          ออนบอร์ด AC Type 2 สูงสุด {VEHICLE_SPECS.acMaxGrossKw} kW (เข้าจริง ~{VEHICLE_SPECS.acNetKw.toFixed(1)} kW)
        </p>
      </div>

      {/* Input Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-7">
        {/* Start & Target Battery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Start % */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="ac-start-pct" className="text-sm font-semibold text-slate-800">
                แบตเริ่มต้น (%)
              </label>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {startPercent}%
              </span>
            </div>
            <input
              id="ac-start-pct"
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              value={startPercent}
              onChange={(e) => handleStartChange(parseFloat(e.target.value) || 0)}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <input
              type="range"
              aria-label="สไลเดอร์แบตเริ่มต้น"
              min={0}
              max={100}
              step={1}
              value={startPercent}
              onChange={(e) => handleStartChange(parseFloat(e.target.value))}
              style={{ background: startSliderBg }}
              className="ev-slider w-full"
            />
          </div>

          {/* Target % */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="ac-target-pct" className="text-sm font-semibold text-slate-800">
                แบตเป้าหมาย (%)
              </label>
              <span className="text-sm font-bold text-[#0066FF] tabular-nums">
                {targetPercent}%
              </span>
            </div>
            <input
              id="ac-target-pct"
              type="number"
              inputMode="numeric"
              min={startPercent}
              max={100}
              value={targetPercent}
              onChange={(e) => handleTargetChange(parseFloat(e.target.value) || 0)}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <input
              type="range"
              aria-label="สไลเดอร์แบตเป้าหมาย"
              min={0}
              max={100}
              step={1}
              value={targetPercent}
              onChange={(e) => handleTargetChange(parseFloat(e.target.value))}
              style={{ background: targetSliderBg }}
              className="ev-slider w-full"
            />
          </div>
        </div>

        {/* AC Charger Power Selection */}
        <div className="space-y-3">
          <div className="text-sm font-semibold text-slate-800">กำลังไฟของเครื่องชาร์จ AC</div>
          <div className="space-y-2.5" role="radiogroup" aria-label="กำลังไฟของเครื่องชาร์จ AC">
            <button
              type="button"
              role="radio"
              aria-checked={chargerMode === 'wallbox'}
              onClick={() => setChargerMode('wallbox')}
              className={`w-full text-left rounded-xl border px-4 py-3.5 transition-colors cursor-pointer ${
                chargerMode === 'wallbox'
                  ? 'border-[#0066FF] bg-blue-50/35 ring-1 ring-[#0066FF]'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div
                className={`text-base font-semibold ${
                  chargerMode === 'wallbox' ? 'text-[#0066FF]' : 'text-slate-900'
                }`}
              >
                Wallbox 6.6 kW (ไฟเข้าจริง 6.0 kW)
              </div>
              <div className="mt-0.5 text-xs sm:text-sm text-slate-500">
                มาตรฐานออนบอร์ดชาร์จ Type 2 ของ JAECOO 6 (หัก Loss 10%)
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={chargerMode === 'custom'}
              onClick={() => setChargerMode('custom')}
              className={`w-full text-left rounded-xl border px-4 py-3.5 transition-colors cursor-pointer ${
                chargerMode === 'custom'
                  ? 'border-[#0066FF] bg-blue-50/35 ring-1 ring-[#0066FF]'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <span
                  className={`text-base font-semibold ${
                    chargerMode === 'custom' ? 'text-[#0066FF]' : 'text-slate-900'
                  }`}
                >
                  กำหนดกำลังไฟเอง (kW)
                </span>
                <span className="text-xs sm:text-sm text-slate-500 whitespace-nowrap">
                  ปรับตามสายชาร์จจริง
                </span>
              </div>
            </button>
          </div>

          {chargerMode === 'custom' && (
            <div className="pt-2 space-y-3 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label
                  htmlFor="ac-custom-kw"
                  className="text-sm font-medium text-slate-700 whitespace-nowrap"
                >
                  กำลังไฟเข้าสุทธิ (kW):
                </label>
                <div className="relative w-full sm:w-44">
                  <input
                    id="ac-custom-kw"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min={0.5}
                    max={22}
                    value={customKw === 0 ? '' : customKw}
                    onChange={handleCustomKwChange}
                    className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-3 pr-12 text-base font-semibold text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-500">
                    kW
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {CUSTOM_KW_PRESETS.map((preset) => (
                  <button
                    key={preset.kw}
                    type="button"
                    onClick={() => setCustomKw(preset.kw)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      Math.abs(customKw - preset.kw) < 0.05
                        ? 'border-[#0066FF] bg-blue-50 text-[#0066FF]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Start Time Input */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="ac-start-time" className="text-sm font-semibold text-slate-800">
              เวลาเริ่มเสียบชาร์จ
            </label>
            <button
              type="button"
              onClick={() => setStartTime(getCurrentTimeHHMM())}
              className="text-sm font-medium text-[#0066FF] hover:text-[#0052CC] transition-colors cursor-pointer whitespace-nowrap"
            >
              ใช้เวลาตอนนี้
            </button>
          </div>
          <input
            id="ac-start-time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Result Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-6">
        {/* Summary Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs sm:text-sm text-slate-500 tabular-nums">
              สรุปการชาร์จ AC ({startPercent}% → {targetPercent}%)
            </div>
            <div className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
              เติมเพิ่ม {result.deltaPercent}% · กำลังไฟสุทธิ {effectiveNetKw.toFixed(2)} kW
            </div>
          </div>
          <div className="p-2 rounded-lg bg-blue-50 text-[#0066FF] shrink-0">
            <PlugZap className="w-5 h-5" />
          </div>
        </div>

        {/* Duration & Finish Time */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-1">
          <div>
            <div className="text-sm text-slate-500">ระยะเวลาชาร์จทั้งหมด</div>
            <div className="mt-1 text-4xl sm:text-5xl font-bold tracking-tight text-[#0066FF] tabular-nums">
              {result.hours} ชม. {result.minutes} นาที
            </div>
          </div>

          <div className="sm:text-right">
            <div className="inline-flex items-center gap-1.5 text-sm text-slate-500">
              <Clock className="w-4 h-4 shrink-0" />
              <span>คาดว่าจะชาร์จเสร็จเวลา</span>
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {result.finishTimeText}
              {daySuffix}
            </div>
            <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
              เริ่มเสียบปลั๊กเวลา {result.startTimeDisplay}
            </div>
          </div>
        </div>

        {/* Battery Fill Progress */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs sm:text-sm font-medium tabular-nums">
            <span className="text-slate-600">ระดับแบตปัจจุบัน {startPercent}%</span>
            <span className="text-[#0066FF]">เป้าหมาย {targetPercent}%</span>
          </div>

          <div className="relative h-5 w-full rounded-md bg-slate-100 overflow-hidden flex">
            {startPercent > 0 && (
              <div
                className="h-full bg-slate-400/70 transition-all duration-200"
                style={{ width: `${startPercent}%` }}
              />
            )}
            {result.deltaPercent > 0 && (
              <div
                className="h-full bg-[#0066FF] transition-all duration-200"
                style={{ width: `${result.deltaPercent}%` }}
              />
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums pt-0.5">
            <span>แบตเดิม ({result.existingKwh.toFixed(1)} kWh)</span>
            <span>เติมเพิ่ม +{result.energyNeededKwh.toFixed(2)} kWh</span>
          </div>
        </div>

        {/* Save to Log CTA */}
        <div className="border-t border-slate-100 pt-5 flex justify-end">
          <button
            type="button"
            onClick={handleRecordClick}
            disabled={result.deltaPercent <= 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0052CC] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>บันทึกผลนี้ลงตารางชาร์จ</span>
          </button>
        </div>
      </div>
    </section>
  );
};
