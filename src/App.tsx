import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { AcCalculatorTab } from './components/AcCalculatorTab';
import { ChargingLogModal } from './components/ChargingLogModal';
import { ChargingLogTab } from './components/ChargingLogTab';
import { TripPlannerTab } from './components/TripPlannerTab';
import {
  AppTab,
  ChargingDraft,
  ChargingRecord,
  DrivingModeId,
  VEHICLE_SPECS,
} from './types/ev';
import { loadChargingRecords, saveChargingRecords } from './utils/storage';

const TABS: { id: AppTab; label: string }[] = [
  { id: 'trip', label: 'วางแผนเดินทาง' },
  { id: 'ac', label: 'คำนวณชาร์จ AC' },
  { id: 'log', label: 'ประวัติการชาร์จ' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('trip');

  // Trip Planner State
  const [distanceKm, setDistanceKm] = useState<number>(150);
  const [isRoundTrip, setIsRoundTrip] = useState<boolean>(false);
  const [startPercent, setStartPercent] = useState<number>(85);
  const [modeId, setModeId] = useState<DrivingModeId>('highway');

  // Charging Log State (Persisted in localStorage)
  const [records, setRecords] = useState<ChargingRecord[]>(() => loadChargingRecords());

  useEffect(() => {
    saveChargingRecords(records);
  }, [records]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalDraft, setModalDraft] = useState<ChargingDraft | null>(null);

  const openNewLogModal = (draft: ChargingDraft | null = null) => {
    setModalDraft(draft);
    setIsModalOpen(true);
  };

  const handleEditRecord = (record: ChargingRecord) => {
    setModalDraft({
      id: record.id,
      date: record.date,
      type: record.type,
      station: record.station,
      startPercent: record.startPercent,
      endPercent: record.endPercent,
      energyKwh: record.energyKwh,
      pricePerUnit: record.pricePerUnit,
    });
    setIsModalOpen(true);
  };

  const handleSaveRecord = (
    data: Omit<ChargingRecord, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setRecords((prev) =>
        prev.map((item) => (item.id === existingId ? { ...item, ...data } : item))
      );
    } else {
      const newRecord: ChargingRecord = {
        ...data,
        id: `chg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
      };
      setRecords((prev) => [newRecord, ...prev]);
    }
    setActiveTab('log');
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: Single-row 3-zone header on desktop, compact 2-row on small mobile */}
      <header className="bg-white border-b border-slate-200/90">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('trip');
            }}
            className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {VEHICLE_SPECS.modelName}
          </a>

          {/* Zone 2: Primary Navigation Tabs (Desktop) */}
          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="เมนูหลัก"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-16 px-1 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center ${
                    isActive
                      ? 'text-[#0066FF]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0066FF]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={() => openNewLogModal(null)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0066FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0052CC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>บันทึกการชาร์จ</span>
          </button>
        </div>

        {/* Mobile Sub-nav Tabs (< md) */}
        <nav
          className="md:hidden border-t border-slate-100 px-4 flex items-center gap-6 overflow-x-auto"
          aria-label="เมนูหลักมือถือ"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#0066FF]' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0066FF]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {activeTab === 'trip' && (
          <TripPlannerTab
            distanceKm={distanceKm}
            setDistanceKm={setDistanceKm}
            isRoundTrip={isRoundTrip}
            setIsRoundTrip={setIsRoundTrip}
            startPercent={startPercent}
            setStartPercent={setStartPercent}
            modeId={modeId}
            setModeId={setModeId}
          />
        )}

        {activeTab === 'ac' && (
          <AcCalculatorTab
            onSaveToLog={(draft) => openNewLogModal(draft)}
          />
        )}

        {activeTab === 'log' && (
          <ChargingLogTab
            records={records}
            onAddNew={() => openNewLogModal(null)}
            onEditRecord={handleEditRecord}
            onDeleteRecord={handleDeleteRecord}
          />
        )}
      </main>

      {/* Clean Footer matching reference screenshots */}
      <footer className="border-t border-slate-200/80 bg-white/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-slate-500">
          <div>
            {VEHICLE_SPECS.fullModelName} · แบตเตอรี่ {VEHICLE_SPECS.batteryType}{' '}
            {VEHICLE_SPECS.batteryCapacityKwh} kWh
          </div>
          <div>ข้อมูลตารางบันทึกการชาร์จจัดเก็บไว้ในอุปกรณ์ของคุณอัตโนมัติ</div>
        </div>
      </footer>

      {/* Add / Edit Charging Log Modal */}
      <ChargingLogModal
        isOpen={isModalOpen}
        initialDraft={modalDraft}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveRecord}
      />
    </div>
  );
}
