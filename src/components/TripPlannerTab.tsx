import React from 'react';
import { AlertTriangle, CheckCircle2, OctagonAlert, Zap } from 'lucide-react';
import { DRIVING_MODES, DrivingModeId, VEHICLE_SPECS } from '../types/ev';
import { calculateTrip } from '../utils/calculations';

interface TripPlannerTabProps {
  distanceKm: number;
  setDistanceKm: (val: number) => void;
  isRoundTrip: boolean;
  setIsRoundTrip: (val: boolean) => void;
  startPercent: number;
  setStartPercent: (val: number) => void;
  modeId: DrivingModeId;
  setModeId: (id: DrivingModeId) => void;
}

const BATTERY_PRESETS = [100, 80, 60, 40];

export const TripPlannerTab: React.FC<TripPlannerTabProps> = ({
  distanceKm,
  setDistanceKm,
  isRoundTrip,
  setIsRoundTrip,
  startPercent,
  setStartPercent,
  modeId,
  setModeId,
}) => {
  const activeMode = DRIVING_MODES.find((m) => m.id === modeId) ?? DRIVING_MODES[1];
  const result = calculateTrip(distanceKm, isRoundTrip, startPercent, modeId);

  const clampedStart = Math.min(100, Math.max(0, startPercent));
  const clampedRemaining = Math.min(100, Math.max(0, result.remainingPercent));
  const usedSegmentWidth = Math.max(0, clampedStart - clampedRemaining);

  const handleDistanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      setDistanceKm(0);
      return;
    }
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      setDistanceKm(Math.max(0, Math.min(2000, parsed)));
    }
  };

  const handleStartPercentChange = (val: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(val)));
    setStartPercent(clamped);
  };

  const sliderBackground = `linear-gradient(to right, #0066FF 0%, #0066FF ${clampedStart}%, #E2E8F0 ${clampedStart}%, #E2E8F0 100%)`;

  return (
    <section aria-labelledby="trip-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <h1
          id="trip-heading"
          className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 text-balance"
        >
          วางแผนการเดินทางและคำนวณพลังงานแบตเตอรี่
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 tabular-nums whitespace-nowrap">
          แบต {VEHICLE_SPECS.batteryType} {VEHICLE_SPECS.batteryCapacityKwh} kWh · NEDC {VEHICLE_SPECS.nedcRangeKm} กม.
        </p>
      </div>

      {/* Input Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-7">
        {/* Distance + Round-trip Toggle */}
        <div className="space-y-2.5">
          <label
            htmlFor="trip-distance-input"
            className="block text-sm font-semibold text-slate-800"
          >
            ระยะทางขับขี่ {isRoundTrip ? '(ขาเดียว · ระบบจะคูณ 2 ไป-กลับ)' : '(ขาเดียว)'}
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <input
                id="trip-distance-input"
                type="number"
                inputMode="decimal"
                min={0}
                max={2000}
                value={distanceKm === 0 ? '' : distanceKm}
                placeholder="0"
                onChange={handleDistanceChange}
                className="w-full h-12 rounded-xl border border-slate-200 bg-white pl-4 pr-14 text-base font-medium text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-500">
                กม.
              </span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isRoundTrip}
              onClick={() => setIsRoundTrip(!isRoundTrip)}
              className={`h-12 px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isRoundTrip
                  ? 'border-[#0066FF] bg-blue-50/70 text-[#0066FF]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                  isRoundTrip
                    ? 'border-[#0066FF] bg-[#0066FF] text-white'
                    : 'border-slate-400 bg-white'
                }`}
              >
                {isRoundTrip && (
                  <svg viewBox="0 0 12 12" className="w-3 h-3 fill-none stroke-current stroke-2">
                    <path d="M2.5 6.5L5 9l4.5-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span>คิดระยะไป-กลับ</span>
            </button>
          </div>
        </div>

        {/* Starting Battery Slider & Presets */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="trip-start-battery"
              className="text-sm font-semibold text-slate-800"
            >
              แบตเตอรี่เริ่มต้น
            </label>
            <div className="flex items-center gap-2">
              <input
                id="trip-start-battery"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                value={clampedStart}
                onChange={(e) => handleStartPercentChange(parseFloat(e.target.value) || 0)}
                className="w-20 h-10 rounded-lg border border-slate-200 bg-white px-3 text-right text-base font-semibold text-slate-900 tabular-nums focus:border-[#0066FF] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <span className="text-sm font-medium text-slate-600">%</span>
            </div>
          </div>

          <input
            type="range"
            aria-label="สไลเดอร์เปอร์เซ็นต์แบตเตอรี่เริ่มต้น"
            min={0}
            max={100}
            step={1}
            value={clampedStart}
            onChange={(e) => handleStartPercentChange(parseFloat(e.target.value))}
            style={{ background: sliderBackground }}
            className="ev-slider w-full"
          />

          <div className="grid grid-cols-4 gap-2.5 pt-1">
            {BATTERY_PRESETS.map((preset) => {
              const isActive = clampedStart === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setStartPercent(preset)}
                  className={`h-10 rounded-lg border text-sm font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[#0066FF] bg-blue-50/70 text-[#0066FF]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  {preset}%
                </button>
              );
            })}
          </div>
        </div>

        {/* Driving Mode Selector */}
        <div className="space-y-3">
          <div className="text-sm font-semibold text-slate-800">
            ลักษณะการขับขี่และอัตราสิ้นเปลือง
          </div>
          <div className="space-y-2.5" role="radiogroup" aria-label="ลักษณะการขับขี่และอัตราสิ้นเปลือง">
            {DRIVING_MODES.map((mode) => {
              const isSelected = mode.id === modeId;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setModeId(mode.id)}
                  className={`w-full text-left rounded-xl border px-4 py-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#0066FF] bg-blue-50/35 ring-1 ring-[#0066FF]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`text-base font-semibold ${
                        isSelected ? 'text-[#0066FF]' : 'text-slate-900'
                      }`}
                    >
                      {mode.title}
                    </span>
                    <span className="text-sm font-semibold text-slate-800 tabular-nums whitespace-nowrap shrink-0">
                      {mode.rangePer100Pct} กม./100%
                    </span>
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-slate-500 tabular-nums">
                    {mode.subtitle} · 1% ≈ {mode.kmPerPercent.toFixed(1)} กม. ·{' '}
                    {mode.kwhPer100Km.toFixed(1)} kWh/100 กม.
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Result Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-6">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs sm:text-sm text-slate-500">
              เส้นทางคำนวณ ({isRoundTrip ? 'ไป-กลับ' : 'ขาเดียว'})
            </div>
            <div className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
              ระยะทาง {result.totalDistanceKm.toLocaleString('th-TH')} กม.
              {isRoundTrip && distanceKm > 0 && (
                <span className="ml-2 text-sm font-normal text-slate-500">
                  ({distanceKm.toLocaleString('th-TH')} × 2)
                </span>
              )}
            </div>
          </div>

          {/* Explicit text + icon status indicator (no hue-only, no pill) */}
          <div
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap self-start sm:self-auto ${
              result.status === 'safe'
                ? 'border-blue-200 bg-blue-50/70 text-[#0066FF]'
                : result.status === 'warning'
                ? 'border-amber-200 bg-amber-50 text-amber-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {result.status === 'safe' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {result.status === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0" />}
            {result.status === 'critical' && <OctagonAlert className="w-4 h-4 shrink-0" />}
            <span>
              {result.status === 'safe' && 'ถึงจุดหมายปลอดภัย · เหลือแบต ≥ 20%'}
              {result.status === 'warning' && 'ควรแวะชาร์จ · เหลือแบต < 20%'}
              {result.status === 'critical' && 'แบตเตอรี่ไม่เพียงพอ · ต้องแวะชาร์จ'}
            </span>
          </div>
        </div>

        {/* Key Metrics Split */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-1">
          <div>
            <div className="text-sm text-slate-500">แบตเตอรี่คงเหลือเมื่อถึงจุดหมาย</div>
            <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
              <span
                className={`text-4xl sm:text-5xl font-bold tracking-tight tabular-nums ${
                  result.status === 'safe'
                    ? 'text-[#0066FF]'
                    : result.status === 'warning'
                    ? 'text-amber-600'
                    : 'text-red-600'
                }`}
              >
                {result.remainingPercent > 0
                  ? `${result.remainingPercent.toFixed(1)}%`
                  : result.remainingPercent === 0
                  ? '0.0%'
                  : `0.0%`}
              </span>
              <span className="text-base text-slate-500 tabular-nums">
                {result.remainingPercent >= 0
                  ? `(${result.remainingKwh.toFixed(1)} kWh)`
                  : `(ขาด ${Math.abs(result.remainingPercent).toFixed(1)}% / ${Math.abs(
                      Math.round(((result.remainingPercent / 100) * VEHICLE_SPECS.batteryCapacityKwh) * 10) / 10
                    ).toFixed(1)} kWh)`}
              </span>
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-sm text-slate-500">ระยะทางที่วิ่งต่อได้</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {result.remainingRangeKm.toLocaleString('th-TH')} กม.
            </div>
            <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
              อ้างอิงโหมด {activeMode.title} ({activeMode.kmPerPercent.toFixed(1)} กม./%)
            </div>
          </div>
        </div>

        {/* Visual Battery Bar */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
            <span>เริ่มต้น {clampedStart}%</span>
            <span>
              ใช้ไป {result.usedPercent.toFixed(1)}% ({result.usedKwh.toFixed(1)} kWh)
            </span>
          </div>

          <div className="relative h-5 w-full rounded-md bg-slate-100 overflow-hidden">
            {/* Remaining battery segment */}
            {clampedRemaining > 0 && (
              <div
                className={`absolute inset-y-0 left-0 transition-all duration-200 ${
                  result.status === 'safe'
                    ? 'bg-[#0066FF]'
                    : result.status === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${clampedRemaining}%` }}
              />
            )}
            {/* Used battery segment */}
            {usedSegmentWidth > 0 && (
              <div
                className="absolute inset-y-0 bg-blue-300/80 transition-all duration-200"
                style={{
                  left: `${clampedRemaining}%`,
                  width: `${usedSegmentWidth}%`,
                }}
              />
            )}
            {/* 20% safety threshold line */}
            <div
              className="absolute inset-y-0 w-0.5 bg-slate-800/70 z-10"
              style={{ left: '20%' }}
              aria-hidden="true"
            />
          </div>

          <div className="relative flex items-center justify-between text-xs text-slate-500 tabular-nums pt-0.5">
            <span>0%</span>
            <span className="font-medium text-slate-700">เกณฑ์ปลอดภัย 20%</span>
            <span>100% ({VEHICLE_SPECS.batteryCapacityKwh} kWh)</span>
          </div>
        </div>

        {/* Consumption Rate Footer Row */}
        <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-sm">
          <span className="text-slate-500">อัตราสิ้นเปลือง</span>
          <span className="font-semibold text-slate-900 tabular-nums">
            {activeMode.kwhPer100Km.toFixed(1)} kWh/100กม.
          </span>
        </div>

        {/* Conditional Charging Stop Recommendation when < 20% */}
        {result.status !== 'safe' && (
          <div
            className={`border-t border-slate-100 pt-5 flex items-start gap-3 ${
              result.status === 'critical' ? 'text-red-900' : 'text-amber-900'
            }`}
          >
            <div
              className={`mt-0.5 p-2 rounded-lg shrink-0 ${
                result.status === 'critical'
                  ? 'bg-red-50 text-red-600'
                  : 'bg-amber-50 text-amber-600'
              }`}
            >
              <Zap className="w-4 h-4" />
            </div>
            <div className="space-y-1 text-sm leading-relaxed">
              <div className="font-semibold">คำแนะนำจุดแวะชาร์จระหว่างทาง (DC CCS2 สูงสุด 80 kW)</div>
              <p className="text-slate-600 tabular-nums">
                {result.status === 'critical' ? (
                  <>
                    แบตเริ่มต้น {clampedStart}% วิ่งได้สูงสุดประมาณ{' '}
                    <span className="font-semibold text-slate-900">
                      {result.maxRangeFromStartKm.toLocaleString('th-TH')} กม.
                    </span>{' '}
                    (ควรแวะชาร์จก่อนครบ{' '}
                    <span className="font-semibold text-slate-900">
                      {result.safeStopDistanceKm.toLocaleString('th-TH')} กม.
                    </span>{' '}
                    เพื่อไม่ให้ต่ำกว่า 20%) แนะนำแวะตู้ DC เติมเพิ่มอย่างน้อย{' '}
                    <span className="font-semibold text-slate-900">
                      +{result.deficitPercentToSafe}%
                    </span>{' '}
                    (ใช้เวลาประมาณ {result.recommendedChargeMinutesDc} นาที หรือชาร์จช่วง 30–80% ประมาณ 30 นาที)
                  </>
                ) : (
                  <>
                    ถึงจุดหมายได้แต่แบตจะเหลือต่ำกว่าเกณฑ์ปลอดภัย 20% แนะนำแวะชาร์จระหว่างทางช่วงก่อนถึงกิโลเมตรที่{' '}
                    <span className="font-semibold text-slate-900">
                      {result.safeStopDistanceKm.toLocaleString('th-TH')}
                    </span>{' '}
                    โดยเติมเพิ่มอย่างน้อย{' '}
                    <span className="font-semibold text-slate-900">
                      +{result.deficitPercentToSafe}%
                    </span>{' '}
                    (ชาร์จ DC ประมาณ {result.recommendedChargeMinutesDc} นาที) เพื่อความอุ่นใจเมื่อถึงปลายทาง
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
