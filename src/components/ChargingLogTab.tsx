import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ChargeType, ChargingRecord } from '../types/ev';
import {
  formatThaiDate,
  getRecordCostPerKm,
  getRecordRangeEquivalentKm,
} from '../utils/calculations';

interface ChargingLogTabProps {
  records: ChargingRecord[];
  onAddNew: () => void;
  onEditRecord: (record: ChargingRecord) => void;
  onDeleteRecord: (id: string) => void;
}

type FilterType = 'ALL' | ChargeType;

export const ChargingLogTab: React.FC<ChargingLogTabProps> = ({
  records,
  onAddNew,
  onEditRecord,
  onDeleteRecord,
}) => {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Assign chronological session numbers (#1 = oldest, #N = newest)
  const numberedRecords = useMemo(() => {
    const asc = [...records].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.createdAt - b.createdAt;
    });
    const withNumbers = asc.map((rec, idx) => ({
      ...rec,
      sessionNumber: idx + 1,
    }));
    // Display newest first
    return withNumbers.reverse();
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (filter === 'ALL') return numberedRecords;
    return numberedRecords.filter((r) => r.type === filter);
  }, [numberedRecords, filter]);

  const summary = useMemo(() => {
    const acCount = records.filter((r) => r.type === 'AC').length;
    const dcCount = records.filter((r) => r.type === 'DC').length;
    const totalKwh = records.reduce((sum, r) => sum + r.energyKwh, 0);
    const totalCost = records.reduce((sum, r) => sum + r.totalCost, 0);
    const totalRangeKm = records.reduce((sum, r) => sum + getRecordRangeEquivalentKm(r), 0);
    const avgCostPerKm = totalRangeKm > 0 ? totalCost / totalRangeKm : 0;

    return {
      totalCount: records.length,
      acCount,
      dcCount,
      totalKwh,
      totalCost,
      avgCostPerKm,
    };
  }, [records]);

  return (
    <section aria-labelledby="log-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <h1
          id="log-heading"
          className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 text-balance"
        >
          ประวัติการชาร์จและสรุปค่าใช้จ่าย
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          บันทึกอัตโนมัติในเครื่อง · แก้ไขและลบรายการได้
        </p>
      </div>

      {/* 2x2 Summary KPI Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* Top-Left */}
          <div className="p-5 sm:p-6 border-b border-slate-100 sm:border-r">
            <div className="text-sm text-slate-500">จำนวนครั้งที่บันทึก</div>
            <div className="mt-1.5 text-2xl sm:text-[28px] font-bold text-slate-900 tabular-nums">
              {summary.totalCount.toLocaleString('th-TH')} ครั้ง
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-500 tabular-nums">
              AC {summary.acCount} ครั้ง · DC {summary.dcCount} ครั้ง
            </div>
          </div>

          {/* Top-Right */}
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <div className="text-sm text-slate-500">พลังงานที่เติมสะสม</div>
            <div className="mt-1.5 text-2xl sm:text-[28px] font-bold text-slate-900 tabular-nums">
              {summary.totalKwh.toLocaleString('th-TH', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}{' '}
              kWh
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-500">
              หน่วยไฟฟ้าที่ชาร์จเข้ารวม
            </div>
          </div>

          {/* Bottom-Left */}
          <div className="p-5 sm:p-6 border-b sm:border-b-0 sm:border-r border-slate-100">
            <div className="text-sm text-slate-500">ค่าใช้จ่ายสะสมทั้งหมด</div>
            <div className="mt-1.5 text-2xl sm:text-[28px] font-bold text-[#0066FF] tabular-nums">
              {summary.totalCost.toLocaleString('th-TH', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              บาท
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-500">
              รวมทั้งชาร์จ AC และ DC
            </div>
          </div>

          {/* Bottom-Right */}
          <div className="p-5 sm:p-6">
            <div className="text-sm text-slate-500">ต้นทุนเฉลี่ยต่อกิโลเมตร</div>
            <div className="mt-1.5 text-2xl sm:text-[28px] font-bold text-slate-900 tabular-nums">
              {summary.avgCostPerKm.toFixed(2)} บาท/กม.
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-500 tabular-nums">
              อ้างอิงระยะวิ่งเฉลี่ย 370 กม./100%
            </div>
          </div>
        </div>
      </div>

      {/* History Table Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        {/* Filter Bar */}
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100"
            role="tablist"
            aria-label="กรองตามประเภทการชาร์จ"
          >
            {(
              [
                { id: 'ALL', label: 'ทั้งหมด' },
                { id: 'AC', label: 'ชาร์จ AC' },
                { id: 'DC', label: 'ชาร์จ DC' },
              ] as const
            ).map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="text-xs sm:text-sm text-slate-500 tabular-nums">
            แสดง {filteredRecords.length} รายการ
          </div>
        </div>

        {/* Table or Empty State */}
        {filteredRecords.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-3">
            <div className="text-base font-semibold text-slate-800">
              {records.length === 0
                ? 'ยังไม่มีประวัติการชาร์จที่บันทึกไว้'
                : `ไม่พบรายการชาร์จประเภท ${filter}`}
            </div>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {records.length === 0
                ? 'เริ่มบันทึกการชาร์จ AC ที่บ้าน หรือ DC ตามสถานี เพื่อติดตามค่าใช้จ่ายและต้นทุนเฉลี่ยต่อกิโลเมตร'
                : 'ลองสลับตัวกรองเป็น "ทั้งหมด" หรือเพิ่มรายการบันทึกการชาร์จใหม่'}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onAddNew}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0066FF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0052CC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>บันทึกการชาร์จครั้งแรก</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50/50">
                  <th className="py-3.5 pl-5 pr-3 whitespace-nowrap">วันที่ / ครั้งที่</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">ประเภท</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">สถานี/สถานที่</th>
                  <th className="py-3.5 px-3 text-right whitespace-nowrap">แบตเริ่มต้น-สิ้นสุด (%)</th>
                  <th className="py-3.5 px-3 text-right whitespace-nowrap">พลังงานที่เติม (kWh)</th>
                  <th className="py-3.5 px-3 text-right whitespace-nowrap">ราคา/หน่วย (บาท)</th>
                  <th className="py-3.5 px-3 text-right whitespace-nowrap">ค่าใช้จ่าย (บาท)</th>
                  <th className="py-3.5 px-3 text-right whitespace-nowrap">เฉลี่ยบาท/กม.</th>
                  <th className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecords.map((rec) => {
                  const costPerKm = getRecordCostPerKm(rec);
                  const isConfirmingDelete = confirmDeleteId === rec.id;

                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 tabular-nums">
                          {formatThaiDate(rec.date)}
                        </div>
                        <div className="text-xs text-slate-400 tabular-nums">
                          ครั้งที่ #{rec.sessionNumber}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            rec.type === 'DC' ? 'text-amber-600' : 'text-[#0066FF]'
                          }`}
                        >
                          {rec.type}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 max-w-[190px] truncate text-slate-700">
                        {rec.station}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap tabular-nums text-slate-700">
                        {rec.startPercent}% → {rec.endPercent}%
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap tabular-nums font-semibold text-slate-900">
                        {rec.energyKwh.toFixed(2)}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap tabular-nums text-slate-600">
                        {rec.pricePerUnit.toFixed(2)}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap tabular-nums font-semibold text-slate-900">
                        {rec.totalCost.toLocaleString('th-TH', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap tabular-nums text-slate-700">
                        {costPerKm.toFixed(2)}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteRecord(rec.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-600 text-xs font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer"
                            >
                              ลบ
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              ยกเลิก
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditRecord(rec)}
                              aria-label={`แก้ไขรายการวันที่ ${formatThaiDate(rec.date)}`}
                              title="แก้ไข"
                              className="p-2 rounded-lg text-slate-400 hover:text-[#0066FF] hover:bg-blue-50 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(rec.id)}
                              aria-label={`ลบรายการวันที่ ${formatThaiDate(rec.date)}`}
                              title="ลบ"
                              className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
