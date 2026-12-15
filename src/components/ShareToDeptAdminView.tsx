import React, { useMemo, useState } from 'react';
import { BUSINESS_UNITS } from '../data/payrollData';
import {
  BusinessUnitCode,
  DepartmentOtMatrix,
  DeptShareLog,
} from '../types/payroll';
import { computeYtdTotals, exportDeptOtCsv, formatHours, formatRm } from '../utils/exportCsv';

interface ShareToDeptAdminViewProps {
  matrices: DepartmentOtMatrix[];
  selectedBu: BusinessUnitCode;
  selectedDepartment: string;
  onSelectBu: (bu: BusinessUnitCode) => void;
  onSelectDepartment: (department: string) => void;
  shareLogs: DeptShareLog[];
  onCreateShareLog: (log: DeptShareLog) => void;
  onOpenMobileNav: () => void;
}

export const ShareToDeptAdminView: React.FC<ShareToDeptAdminViewProps> = ({
  matrices,
  selectedBu,
  selectedDepartment,
  onSelectBu,
  onSelectDepartment,
  shareLogs,
  onCreateShareLog,
  onOpenMobileNav,
}) => {
  const [toastVisible, setToastVisible] = useState(true);
  const [toastMessage, setToastMessage] = useState(
    'Berjaya Dikongsi — STMB (Technical Operations)',
  );
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [readerPreviewOpen, setReaderPreviewOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedMonthRow, setSelectedMonthRow] = useState<string | null>('Nov 2026');

  const buDepartments = useMemo(
    () => matrices.filter((m) => m.bu === selectedBu),
    [matrices, selectedBu],
  );

  const currentMatrix = useMemo(() => {
    return (
      buDepartments.find((m) => m.department === selectedDepartment) ||
      buDepartments[0] ||
      matrices[0]
    );
  }, [buDepartments, selectedDepartment, matrices]);

  const [recipientEmail, setRecipientEmail] = useState(
    currentMatrix?.deptAdminEmail || '',
  );
  const [expiresInDays, setExpiresInDays] = useState<number>(7);

  const handleBuChange = (newBu: BusinessUnitCode) => {
    onSelectBu(newBu);
    const firstDept = matrices.find((m) => m.bu === newBu);
    if (firstDept) {
      onSelectDepartment(firstDept.department);
      setRecipientEmail(firstDept.deptAdminEmail);
    }
  };

  const handleDepartmentChange = (dept: string) => {
    onSelectDepartment(dept);
    const matched = matrices.find(
      (m) => m.bu === selectedBu && m.department === dept,
    );
    if (matched) {
      setRecipientEmail(matched.deptAdminEmail);
    }
  };

  const novRow = currentMatrix.monthlyRows[currentMatrix.monthlyRows.length - 1];
  const oktRow = currentMatrix.monthlyRows[currentMatrix.monthlyRows.length - 2];
  const momPercent =
    oktRow && oktRow.totalOtRm > 0
      ? ((novRow.totalOtRm - oktRow.totalOtRm) / oktRow.totalOtRm) * 100
      : 0;
  const avgOtPerStaff =
    currentMatrix.activeStaff > 0
      ? Math.round(novRow.totalOtRm / currentMatrix.activeStaff)
      : 0;
  const ytd = useMemo(() => computeYtdTotals(currentMatrix), [currentMatrix]);

  const activeMonthDetail = useMemo(
    () =>
      currentMatrix.monthlyRows.find((r) => r.month === selectedMonthRow) ||
      novRow,
    [currentMatrix, selectedMonthRow, novRow],
  );

  const handleOpenShareModal = () => {
    setRecipientEmail(currentMatrix.deptAdminEmail);
    setShareModalOpen(true);
  };

  const handleConfirmShare = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = `PG-${currentMatrix.bu}-${Math.floor(1000 + Math.random() * 9000)}`;
    const slug = `${currentMatrix.bu.toLowerCase()}-${currentMatrix.department
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newLog: DeptShareLog = {
      id: `share-${Date.now()}`,
      bu: currentMatrix.bu,
      department: currentMatrix.department,
      recipientEmail: recipientEmail.trim() || currentMatrix.deptAdminEmail,
      sharedBy: 'Nurul Ain (HR Korporat)',
      sharedAt: `14 Dis 2026, ${timeStr}`,
      expiresInDays,
      accessCode: randomCode,
      shareUrl: `https://paygrid.hr/dept-view/${slug}?token=${randomCode}`,
    };

    onCreateShareLog(newLog);
    setShareModalOpen(false);
    setToastMessage(
      `Berjaya Dikongsi — ${currentMatrix.bu} (${currentMatrix.department})`,
    );
    setToastVisible(true);
  };

  const handleExportExcel = () => {
    exportDeptOtCsv(currentMatrix);
    setToastMessage(
      `Fail Excel/CSV Jabatan dimuat turun — ${currentMatrix.bu} (${currentMatrix.department})`,
    );
    setToastVisible(true);
  };

  const handleCopyUrl = (id: string, url: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      {/* Top Header with Action Bar */}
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
              Paparan Admin Jabatan — OT Sahaja
            </h1>
            <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
              Pratonton laporan terhad sebelum dikongsi secara selamat kepada Ketua &amp; Admin Jabatan
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface-container-lowest text-primary rounded border border-outline-variant hover:bg-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              download
            </span>
            <span className="font-label text-[13px] font-semibold">
              Eksport Excel Jabatan
            </span>
          </button>

          <button
            id="share-btn"
            type="button"
            onClick={handleOpenShareModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded border border-primary hover:bg-navy-hover active:bg-navy-active transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              send
            </span>
            <span className="font-label text-[13px] font-semibold">
              Hantar &amp; Kongsi Pautan Jabatan
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 flex flex-col gap-4">
        {/* Confirmation Toast / Banner */}
        {toastVisible && (
          <div
            id="share-toast"
            role="status"
            className="bg-success-container border border-success-border rounded-md px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-on-success-container">
              <span
                className="material-symbols-outlined text-[18px] text-success"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span id="toast-text" className="font-label text-[13px] font-semibold">
                {toastMessage}
              </span>
            </div>
            <button
              id="close-toast"
              type="button"
              onClick={() => setToastVisible(false)}
              aria-label="Tutup notifikasi"
              className="text-on-success-container hover:text-success p-1 rounded"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        {/* Top Control Bar: Select BU & Department + Green Privacy Notice */}
        <section
          aria-label="Kawalan Jabatan dan Privasi"
          className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="dept-bu"
                className="font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap"
              >
                Business Unit:
              </label>
              <select
                id="dept-bu"
                value={selectedBu}
                onChange={(e) => handleBuChange(e.target.value as BusinessUnitCode)}
                className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-1.5 font-label text-[12px] font-medium text-on-surface focus:border-primary"
              >
                {BUSINESS_UNITS.map((unit) => (
                  <option key={unit.code} value={unit.code}>
                    {unit.code}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="dept-name"
                className="font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap"
              >
                Jabatan:
              </label>
              <select
                id="dept-name"
                value={currentMatrix.department}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-1.5 font-label text-[12px] font-medium text-on-surface focus:border-primary"
              >
                {buDepartments.map((dept) => (
                  <option key={dept.department} value={dept.department}>
                    {dept.department}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            role="status"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-success-container text-on-success-container border border-success-border"
          >
            <span
              className="material-symbols-outlined text-[15px] text-success shrink-0"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="font-label text-[12px] font-medium">
              Mod Terhad: Kos OT Sahaja — Gaji Pokok &amp; Elaun Lain Disembunyikan
            </span>
          </div>
        </section>

        {/* 4 Compact Department KPI Cards */}
        <section
          aria-label="Metrik Jabatan"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        >
          <article className="bg-info-container border border-info-border rounded-md p-4 flex flex-col justify-between gap-1 h-full">
            <span className="font-label text-[12px] font-medium text-on-info-container">
              Kos OT Nov
            </span>
            <span className="font-display text-[28px] leading-[34px] tracking-[-0.5px] font-bold text-on-info-container tabular-nums">
              {formatRm(novRow.totalOtRm)}
            </span>
          </article>

          <article className="bg-warning-container border border-warning-border rounded-md p-4 flex flex-col justify-between gap-1 h-full">
            <span className="font-label text-[12px] font-medium text-on-warning-container">
              Perubahan MoM
            </span>
            <span className="font-display text-[28px] leading-[34px] tracking-[-0.5px] font-bold text-on-warning-container tabular-nums">
              {momPercent >= 0 ? `+${momPercent.toFixed(1)}%` : `${momPercent.toFixed(1)}%`}
            </span>
          </article>

          <article className="bg-secondary-container border border-secondary-border rounded-md p-4 flex flex-col justify-between gap-1 h-full">
            <span className="font-label text-[12px] font-medium text-on-secondary-container">
              Staf Aktif
            </span>
            <span className="font-display text-[28px] leading-[34px] tracking-[-0.5px] font-bold text-on-secondary-container tabular-nums">
              {currentMatrix.activeStaff} orang
            </span>
          </article>

          <article className="bg-tertiary-container border border-tertiary-border rounded-md p-4 flex flex-col justify-between gap-1 h-full">
            <span className="font-label text-[12px] font-medium text-on-tertiary-container">
              Purata OT/Staf
            </span>
            <span className="font-display text-[28px] leading-[34px] tracking-[-0.5px] font-bold text-on-tertiary-container tabular-nums">
              {formatRm(avgOtPerStaff)}
            </span>
          </article>
        </section>

        {/* Preview of Restricted Excel-Style Matrix Table (OT Elements Only) */}
        <section aria-label="Pratonton Matriks OT Jabatan" className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-[18px] leading-[24px] tracking-[-0.15px] font-semibold text-on-surface">
              Pratonton Matriks OT — {currentMatrix.bu} ({currentMatrix.department})
            </h2>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-semibold tracking-[0.25px] text-on-success-container bg-success-container px-2.5 py-1 rounded border border-success-border">
                <span
                  className="material-symbols-outlined text-[13px] text-success"
                  aria-hidden="true"
                >
                  lock
                </span>
                <span>Tiada kolum Gaji Pokok atau Potongan Peribadi</span>
              </span>
              <button
                type="button"
                onClick={() => setReaderPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 font-label text-[12px] font-medium text-primary bg-surface-container-lowest hover:bg-surface-container-low px-2.5 py-1 rounded border border-outline-variant transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  visibility
                </span>
                <span>Uji Paparan Pembaca</span>
              </button>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-primary text-on-primary">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 bg-primary px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Bulan
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Normal / Off Day
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Rest Day
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Excess Rest Day
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Fixed OT (RD)
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Meal Allowance
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Jumlah OT RM
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 text-right font-label text-[11px] font-semibold tracking-[0.25px] whitespace-nowrap"
                  >
                    Jumlah Jam OT
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {currentMatrix.monthlyRows.map((row) => {
                  const isHighlighted = row.isCurrentMonth;
                  const isSelected = selectedMonthRow === row.month;
                  const rowBg = isHighlighted
                    ? 'bg-primary-container'
                    : isSelected
                      ? 'bg-surface-container-low'
                      : 'bg-surface-container-lowest hover:bg-primary-container';

                  return (
                    <tr
                      key={row.month}
                      onClick={() => setSelectedMonthRow(row.month)}
                      className={`${rowBg} transition-colors duration-150 cursor-pointer`}
                    >
                      <td
                        className={`sticky left-0 z-10 px-3 py-2 border-r border-outline-variant font-label whitespace-nowrap ${
                          isHighlighted
                            ? 'bg-primary-container text-[13px] font-semibold text-primary'
                            : isSelected
                              ? 'bg-surface-container-low text-[12px] font-semibold text-on-surface'
                              : 'bg-surface-container-lowest text-[12px] font-medium text-on-surface'
                        }`}
                      >
                        {row.month}
                      </td>
                      <td
                        className={`px-3 py-2 border-r border-outline-variant text-right font-mono tabular-nums whitespace-nowrap ${
                          isHighlighted
                            ? 'text-[13px] font-semibold text-on-surface'
                            : 'text-[12px] font-medium text-on-surface'
                        }`}
                      >
                        {formatRm(row.normalOffDay)}
                      </td>
                      <td
                        className={`px-3 py-2 border-r border-outline-variant text-right font-mono tabular-nums whitespace-nowrap ${
                          isHighlighted
                            ? 'text-[13px] font-semibold text-on-surface'
                            : 'text-[12px] font-medium text-on-surface'
                        }`}
                      >
                        {formatRm(row.restDay)}
                      </td>
                      <td
                        className={`px-3 py-2 border-r border-outline-variant text-right font-mono tabular-nums whitespace-nowrap ${
                          isHighlighted
                            ? 'text-[13px] font-semibold text-on-surface'
                            : 'text-[12px] font-medium text-on-surface'
                        }`}
                      >
                        {formatRm(row.excessRestDay)}
                      </td>
                      <td
                        className={`px-3 py-2 border-r border-outline-variant text-right font-mono tabular-nums whitespace-nowrap ${
                          isHighlighted
                            ? 'text-[13px] font-semibold text-on-surface'
                            : 'text-[12px] font-medium text-on-surface'
                        }`}
                      >
                        {formatRm(row.fixedOtRd)}
                      </td>
                      <td
                        className={`px-3 py-2 border-r border-outline-variant text-right font-mono tabular-nums whitespace-nowrap ${
                          isHighlighted
                            ? 'text-[13px] font-semibold text-on-surface'
                            : 'text-[12px] font-medium text-on-surface'
                        }`}
                      >
                        {formatRm(row.mealAllowance)}
                      </td>
                      <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[13px] font-semibold text-primary tabular-nums whitespace-nowrap">
                        {formatRm(row.totalOtRm)}
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-mono text-secondary tabular-nums whitespace-nowrap ${
                          isHighlighted
                            ? 'text-[13px] font-semibold'
                            : 'text-[12px] font-medium'
                        }`}
                      >
                        {formatHours(row.totalOtHours)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-surface-container-low border-t-2 border-primary">
                  <td className="sticky left-0 z-10 bg-surface-container-low px-3 py-2 border-r border-outline-variant font-label text-[13px] font-semibold text-on-surface whitespace-nowrap">
                    Jumlah YTD
                  </td>
                  <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[13px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
                    {formatRm(ytd.normalOffDay)}
                  </td>
                  <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[13px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
                    {formatRm(ytd.restDay)}
                  </td>
                  <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[13px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
                    {formatRm(ytd.excessRestDay)}
                  </td>
                  <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[13px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
                    {formatRm(ytd.fixedOtRd)}
                  </td>
                  <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[13px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
                    {formatRm(ytd.mealAllowance)}
                  </td>
                  <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[13px] font-semibold text-primary tabular-nums whitespace-nowrap">
                    {formatRm(ytd.totalOtRm)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-[13px] font-semibold text-secondary tabular-nums whitespace-nowrap">
                    {formatHours(ytd.totalOtHours)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Bottom Summary Strip: Selected Month Breakdown & Share History */}
        <section
          aria-label="Komposisi Elemen OT dan Rekod Perkongsian"
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[15px] font-semibold text-on-surface">
                Pecahan Elemen OT — {activeMonthDetail.month}
              </h3>
              <span className="font-mono text-[12px] font-semibold text-primary tabular-nums">
                {formatRm(activeMonthDetail.totalOtRm)}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {[
                {
                  label: 'Normal / Off Day',
                  val: activeMonthDetail.normalOffDay,
                  color: 'bg-primary',
                },
                {
                  label: 'Rest Day',
                  val: activeMonthDetail.restDay,
                  color: 'bg-secondary',
                },
                {
                  label: 'Excess Rest Day',
                  val: activeMonthDetail.excessRestDay,
                  color: 'bg-tertiary',
                },
                {
                  label: 'Fixed OT (RD)',
                  val: activeMonthDetail.fixedOtRd,
                  color: 'bg-info',
                },
                {
                  label: 'Meal Allowance',
                  val: activeMonthDetail.mealAllowance,
                  color: 'bg-warning',
                },
              ].map((item) => {
                const pct =
                  activeMonthDetail.totalOtRm > 0
                    ? Math.round((item.val / activeMonthDetail.totalOtRm) * 100)
                    : 0;
                return (
                  <div key={item.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-on-surface-variant">{item.label}</span>
                      <span className="font-mono font-medium text-on-surface tabular-nums">
                        {formatRm(item.val)} · {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-container-low rounded overflow-hidden">
                      <div
                        className={`h-full ${item.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[15px] font-semibold text-on-surface">
                Rekod Perkongsian Pautan Jabatan
              </h3>
              <span className="font-body text-[12px] text-on-surface-variant tabular-nums">
                {shareLogs.length} pautan aktif
              </span>
            </div>
            <div className="flex flex-col divide-y divide-outline-variant">
              {shareLogs.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-label text-[13px] font-semibold text-on-surface truncate">
                      {log.bu} · {log.department}
                    </span>
                    <span className="font-body text-[12px] text-on-surface-variant truncate">
                      {log.recipientEmail} · {log.sharedAt} · Sah {log.expiresInDays} hari
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(log.id, log.shareUrl)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-primary font-label text-[12px] font-medium whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {copiedId === log.id ? 'check' : 'content_copy'}
                    </span>
                    <span>{copiedId === log.id ? 'Disalin' : 'Salin Pautan'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Modal: Send & Share Department Link */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg w-full max-w-lg p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="share-modal-title"
                  className="font-headline text-[18px] font-semibold text-on-surface"
                >
                  Kongsi Pautan Terhad Admin Jabatan
                </h2>
                <p className="font-body text-[12px] text-on-surface-variant mt-0.5">
                  Hanya matriks kos OT dan jumlah jam untuk {currentMatrix.bu} ({currentMatrix.department}) akan dipaparkan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                aria-label="Tutup dialog"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleConfirmShare} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="recipient-email"
                  className="font-label text-[12px] font-medium text-on-surface"
                >
                  Emel Ketua / Admin Jabatan
                </label>
                <input
                  id="recipient-email"
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface-container-lowest text-[13px] text-on-surface focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="link-expiry"
                  className="font-label text-[12px] font-medium text-on-surface"
                >
                  Tempoh Sah Pautan
                </label>
                <select
                  id="link-expiry"
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded border border-outline-variant bg-surface-container-lowest text-[13px] text-on-surface focus:border-primary"
                >
                  <option value={7}>7 Hari (Disyorkan)</option>
                  <option value={14}>14 Hari</option>
                  <option value={30}>30 Hari</option>
                </select>
              </div>

              <div className="bg-success-container border border-success-border rounded p-3 flex items-start gap-2 text-on-success-container">
                <span
                  className="material-symbols-outlined text-[16px] text-success shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  shield_lock
                </span>
                <span className="font-body text-[12px]">
                  Dasar Privasi Aktif: Kolum Gaji Pokok, Elaun Tetap, KWSP, PERKESO dan PCB disekat secara automatik daripada pautan ini.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShareModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low font-label text-[13px] font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-navy-hover font-label text-[13px] font-semibold"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    send
                  </span>
                  <span>Sahkan &amp; Hantar Pautan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Dept Admin Read-Only Reader Simulation */}
      {readerPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-preview-title"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 border-b border-outline-variant pb-3">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-[11px] font-semibold text-success">
                  PAPARAN BACA-SAHAJA ADMIN JABATAN
                </span>
                <h2
                  id="reader-preview-title"
                  className="font-headline text-[18px] font-bold text-on-surface"
                >
                  Ringkasan Kos OT — {currentMatrix.bu} ({currentMatrix.department})
                </h2>
                <span className="font-body text-[12px] text-on-surface-variant">
                  Penerima: {currentMatrix.deptAdminName} ({currentMatrix.deptAdminEmail})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setReaderPreviewOpen(false)}
                aria-label="Tutup pratonton"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-info-container border border-info-border rounded p-3">
                <span className="block text-[11px] text-on-info-container">Kos OT Nov</span>
                <span className="font-display text-[18px] font-bold text-on-info-container tabular-nums">
                  {formatRm(novRow.totalOtRm)}
                </span>
              </div>
              <div className="bg-warning-container border border-warning-border rounded p-3">
                <span className="block text-[11px] text-on-warning-container">Perubahan MoM</span>
                <span className="font-display text-[18px] font-bold text-on-warning-container tabular-nums">
                  {momPercent >= 0 ? `+${momPercent.toFixed(1)}%` : `${momPercent.toFixed(1)}%`}
                </span>
              </div>
              <div className="bg-secondary-container border border-secondary-border rounded p-3">
                <span className="block text-[11px] text-on-secondary-container">Jumlah YTD</span>
                <span className="font-display text-[18px] font-bold text-on-secondary-container tabular-nums">
                  {formatRm(ytd.totalOtRm)}
                </span>
              </div>
              <div className="bg-tertiary-container border border-tertiary-border rounded p-3">
                <span className="block text-[11px] text-on-tertiary-container">Jam OT Nov</span>
                <span className="font-display text-[18px] font-bold text-on-tertiary-container tabular-nums">
                  {formatHours(novRow.totalOtHours)}
                </span>
              </div>
            </div>

            <p className="font-body text-[12px] text-on-surface-variant">
              Nota: Admin Jabatan hanya dapat melihat agregat bulanan di atas dan memuat turun matriks OT tanpa maklumat gaji individu.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleExportExcel}
                className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest text-primary hover:bg-surface-container-low font-label text-[12px] font-semibold"
              >
                Muat Turun Excel Terhad
              </button>
              <button
                type="button"
                onClick={() => setReaderPreviewOpen(false)}
                className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-navy-hover font-label text-[12px] font-semibold"
              >
                Tutup Pratonton
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
