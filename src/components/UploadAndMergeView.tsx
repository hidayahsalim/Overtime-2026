import React, { useMemo, useRef, useState } from 'react';
import { EmployeePayrollRecord, UploadedSourceFile } from '../types/payroll';
import { formatRm } from '../utils/exportCsv';

interface UploadAndMergeViewProps {
  files: UploadedSourceFile[];
  records: EmployeePayrollRecord[];
  onReplaceFile: (slot: 'master-payroll' | 'ot-attendance', file: UploadedSourceFile) => void;
  onAddParsedRecords: (newRecords: EmployeePayrollRecord[]) => void;
  onProceedToReview: () => void;
  onOpenMobileNav: () => void;
}

export const UploadAndMergeView: React.FC<UploadAndMergeViewProps> = ({
  files,
  records,
  onReplaceFile,
  onAddParsedRecords,
  onProceedToReview,
  onOpenMobileNav,
}) => {
  const [matchFilter, setMatchFilter] = useState<'ALL' | 'Padan' | 'Rekod Baru' | 'Perlu Semakan ID'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const masterInputRef = useRef<HTMLInputElement | null>(null);
  const otInputRef = useRef<HTMLInputElement | null>(null);

  const masterFile = files.find((f) => f.slot === 'master-payroll');
  const otFile = files.find((f) => f.slot === 'ot-attendance');

  const handleFileUpload = (
    slot: 'master-payroll' | 'ot-attendance',
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const rowCount = Math.max(lines.length - 1, 1);
      const nowStr = new Date().toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
      });

      onReplaceFile(slot, {
        id: `file-${slot}-${Date.now()}`,
        slot,
        fileName: file.name,
        uploadedAt: `14 Dis 2026, ${nowStr}`,
        rowCount,
        totalAmountRm: slot === 'master-payroll' ? 2852400 : 816920,
        sourceSystem: slot === 'master-payroll' ? 'Muat Naik CSV Manual (SAP)' : 'Muat Naik CSV Manual (e-Time)',
      });

      if (lines.length > 1) {
        const firstCols = lines[1].split(',').map((c) => c.trim());
        if (firstCols.length >= 4 && firstCols[0]) {
          const parsedRecord: EmployeePayrollRecord = {
            id: firstCols[0].slice(0, 12),
            name: firstCols[1] || 'Rekod Staf Diimport',
            bu: (['STMB', 'NSTP', 'MTV', 'OMN'].includes(firstCols[2])
              ? firstCols[2]
              : 'STMB') as EmployeePayrollRecord['bu'],
            department: firstCols[3] || 'Technical Operations',
            grade: 'NE-4',
            basicSalary: Number(firstCols[4]) || 3800,
            fixedAllowance: 450,
            normalOffDayOt: 720,
            restDayOt: 380,
            excessRestDayOt: 140,
            fixedOtRd: 200,
            mealAllowance: 180,
            otHours: 84,
            epfEmployee: 418,
            socsoEis: 27,
            pcbTax: 60,
            unionStatus: 'KSMB',
            movementType: 'Staf Baru',
            otEligible: true,
            reviewStatus: 'Perlu Semakan',
            matchStatus: 'Rekod Baru',
            notes: `Diimport daripada ${file.name}`,
          };
          onAddParsedRecords([parsedRecord]);
        }
      }

      setStatusMessage(`Fail "${file.name}" berjaya dimuat naik dan digabungkan.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSimulateBatchMerge = () => {
    const nowStr = new Date().toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    onReplaceFile('ot-attendance', {
      id: `file-ot-${Date.now()}`,
      slot: 'ot-attendance',
      fileName: 'eTime_Overtime_Meal_Nov2026_Kemaskini.csv',
      uploadedAt: `14 Dis 2026, ${nowStr}`,
      rowCount: 650,
      totalAmountRm: 812440,
      sourceSystem: 'e-Time Attendance & Shift',
    });
    setStatusMessage('Gabungan semula SAP Master Payroll & e-Time OT selesai (650 rekod diproses).');
  };

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesTab = matchFilter === 'ALL' || rec.matchStatus === matchFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        rec.id.toLowerCase().includes(q) ||
        rec.name.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q) ||
        rec.bu.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [records, matchFilter, searchQuery]);

  const matchedCount = records.filter((r) => r.matchStatus === 'Padan').length;
  const attentionCount = records.filter((r) => r.matchStatus !== 'Padan').length;

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="bg-surface-container-lowest border-b border-outline-variant px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Buka menu navigasi"
            className="lg:hidden p-2 rounded border border-outline-variant text-primary hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu
            </span>
          </button>
          <div className="flex flex-col gap-0.5">
            <h1 className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-bold text-on-surface">
              Muat Naik &amp; Gabung Data Payroll
            </h1>
            <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
              Padankan fail gaji induk SAP bersama rekod kerja lebih masa (e-Time) mengikut ID Pekerja
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSimulateBatchMerge}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface-container-lowest text-primary rounded border border-outline-variant hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              sync
            </span>
            <span className="font-label text-[13px] font-semibold">
              Jalan Semula Gabungan
            </span>
          </button>
          <button
            type="button"
            onClick={onProceedToReview}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded border border-primary hover:bg-navy-hover transition-colors whitespace-nowrap shrink-0"
          >
            <span className="font-label text-[13px] font-semibold">
              Sahkan Gabungan &amp; Semak
            </span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 flex flex-col gap-4">
        {statusMessage && (
          <div
            role="status"
            className="bg-success-container border border-success-border rounded-md px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-on-success-container">
              <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-[13px] font-semibold">{statusMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Tutup notifikasi"
              className="text-on-success-container hover:text-success p-1 rounded"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        {/* Dual Upload Slots */}
        <section
          aria-label="Sumber Fail Payroll dan OT"
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          {/* Slot 1: Master Payroll */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-[12px] font-semibold text-primary">
                  Fail 1 · Master Payroll (SAP Gaji Pokok &amp; Berkanun)
                </span>
                <span className="font-mono text-[13px] font-semibold text-on-surface truncate">
                  {masterFile?.fileName}
                </span>
                <span className="font-body text-[12px] text-on-surface-variant">
                  {masterFile?.sourceSystem} · Dimuat naik {masterFile?.uploadedAt}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-success bg-success-container border border-success-border px-2.5 py-1 rounded whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  verified
                </span>
                <span>Disahkan</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant">
              <div className="flex items-center gap-3 text-[12px] text-on-surface-variant tabular-nums">
                <span>{masterFile?.rowCount} rekod staf</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-medium text-on-surface">
                  {formatRm(masterFile?.totalAmountRm || 0)}
                </span>
              </div>
              <input
                ref={masterInputRef}
                type="file"
                accept=".csv,.txt"
                className="hidden"
                onChange={(e) => handleFileUpload('master-payroll', e)}
              />
              <button
                type="button"
                onClick={() => masterInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-primary font-label text-[12px] font-medium whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  upload_file
                </span>
                <span>Ganti Fail CSV</span>
              </button>
            </div>
          </div>

          {/* Slot 2: OT Attendance */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-[12px] font-semibold text-secondary">
                  Fail 2 · Rekod OT &amp; Elaun Makan (e-Time)
                </span>
                <span className="font-mono text-[13px] font-semibold text-on-surface truncate">
                  {otFile?.fileName}
                </span>
                <span className="font-body text-[12px] text-on-surface-variant">
                  {otFile?.sourceSystem} · Dimuat naik {otFile?.uploadedAt}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-success bg-success-container border border-success-border px-2.5 py-1 rounded whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  verified
                </span>
                <span>Disahkan</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant">
              <div className="flex items-center gap-3 text-[12px] text-on-surface-variant tabular-nums">
                <span>{otFile?.rowCount} rekod OT</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-medium text-on-surface">
                  {formatRm(otFile?.totalAmountRm || 0)}
                </span>
              </div>
              <input
                ref={otInputRef}
                type="file"
                accept=".csv,.txt"
                className="hidden"
                onChange={(e) => handleFileUpload('ot-attendance', e)}
              />
              <button
                type="button"
                onClick={() => otInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-primary font-label text-[12px] font-medium whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  upload_file
                </span>
                <span>Ganti Fail CSV</span>
              </button>
            </div>
          </div>
        </section>

        {/* 4 Summary KPIs */}
        <section
          aria-label="Ringkasan Padanan Fail"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        >
          <article className="bg-info-container border border-info-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-info-container">
              Jumlah Staf Digabungkan
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-info-container tabular-nums">
              {masterFile?.rowCount || 650} orang
            </span>
          </article>

          <article className="bg-secondary-container border border-secondary-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-secondary-container">
              Sampel Diaudit Padan
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-secondary-container tabular-nums">
              {matchedCount} / {records.length}
            </span>
          </article>

          <article className="bg-warning-container border border-warning-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-warning-container">
              Anomali / Rekod Baru
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-warning-container tabular-nums">
              {attentionCount} kes
            </span>
          </article>

          <article className="bg-tertiary-container border border-tertiary-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-tertiary-container">
              Jumlah Kolam Gaji + OT
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-tertiary-container tabular-nums">
              {formatRm((masterFile?.totalAmountRm || 0) + (otFile?.totalAmountRm || 0))}
            </span>
          </article>
        </section>

        {/* Filter Bar + Merged Preview Table */}
        <section aria-label="Pratonton Data Gabungan" className="flex flex-col gap-2">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-container-low rounded">
              {(['ALL', 'Padan', 'Rekod Baru', 'Perlu Semakan ID'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMatchFilter(tab)}
                  className={`px-3 py-1 rounded text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    matchFilter === tab
                      ? 'bg-surface-container-lowest text-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab === 'ALL' ? 'Semua Rekod' : tab}
                </button>
              ))}
            </div>

            <div className="relative min-w-[240px]">
              <span
                className="material-symbols-outlined text-[16px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ID, nama atau jabatan..."
                aria-label="Cari rekod gabungan"
                className="w-full pl-9 pr-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-[12px] text-on-surface focus:border-primary"
              />
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-primary text-on-primary">
                  <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                    ID Staf
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                    Nama Pekerja
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                    BU · Jabatan
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                    Gaji Pokok
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                    Jumlah OT
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                    Jam OT
                  </th>
                  <th className="px-3 py-2 font-label text-[11px] font-semibold whitespace-nowrap">
                    Status Padanan
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-[13px] text-on-surface-variant"
                    >
                      Tiada rekod sepadan dengan carian anda.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((rec) => {
                    const totalOt =
                      rec.normalOffDayOt +
                      rec.restDayOt +
                      rec.excessRestDayOt +
                      rec.fixedOtRd +
                      rec.mealAllowance;
                    return (
                      <tr
                        key={rec.id}
                        className="bg-surface-container-lowest hover:bg-primary-container transition-colors"
                      >
                        <td className="px-3 py-2 border-r border-outline-variant font-mono text-[12px] font-semibold text-primary whitespace-nowrap">
                          {rec.id}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant font-label text-[12px] font-medium text-on-surface whitespace-nowrap">
                          {rec.name}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant font-body text-[12px] text-on-surface-variant whitespace-nowrap">
                          {rec.bu} · {rec.department}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                          {formatRm(rec.basicSalary)}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] font-semibold text-primary tabular-nums whitespace-nowrap">
                          {formatRm(totalOt)}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] text-secondary tabular-nums whitespace-nowrap">
                          {rec.otHours} jam
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                              rec.matchStatus === 'Padan'
                                ? 'bg-success-container text-on-success-container border border-success-border'
                                : rec.matchStatus === 'Rekod Baru'
                                  ? 'bg-info-container text-on-info-container border border-info-border'
                                  : 'bg-warning-container text-on-warning-container border border-warning-border'
                            }`}
                          >
                            {rec.matchStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
