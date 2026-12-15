import React, { useMemo, useState } from 'react';
import { BUSINESS_UNITS } from '../data/payrollData';
import {
  BusinessUnitCode,
  DepartmentOtMatrix,
  EmployeePayrollRecord,
} from '../types/payroll';
import { exportFullHrCsv, formatRm } from '../utils/exportCsv';

interface HrFullReportViewProps {
  matrices: DepartmentOtMatrix[];
  records: EmployeePayrollRecord[];
  onOpenDeptAdminPreview: (bu: BusinessUnitCode, department: string) => void;
  onOpenMobileNav: () => void;
}

export const HrFullReportView: React.FC<HrFullReportViewProps> = ({
  matrices,
  records,
  onOpenDeptAdminPreview,
  onOpenMobileNav,
}) => {
  const [viewMode, setViewMode] = useState<'DEPT' | 'STAFF'>('DEPT');
  const [buFilter, setBuFilter] = useState<'ALL' | BusinessUnitCode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportToast, setExportToast] = useState<string | null>(null);

  const deptSummaries = useMemo(() => {
    return matrices
      .filter((m) => buFilter === 'ALL' || m.bu === buFilter)
      .map((m) => {
        const novOt = m.monthlyRows[m.monthlyRows.length - 1].totalOtRm;
        const estBasicPool = m.activeStaff * 4250;
        const estFixedAllowance = m.activeStaff * 520;
        const estStatutory = Math.round((estBasicPool + estFixedAllowance) * 0.138);
        const grossCost = estBasicPool + estFixedAllowance + novOt;
        const otRatio = grossCost > 0 ? (novOt / grossCost) * 100 : 0;
        return {
          ...m,
          novOt,
          estBasicPool,
          estFixedAllowance,
          estStatutory,
          grossCost,
          otRatio,
        };
      });
  }, [matrices, buFilter]);

  const filteredEmployees = useMemo(() => {
    return records.filter((rec) => {
      if (buFilter !== 'ALL' && rec.bu !== buFilter) return false;
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !rec.id.toLowerCase().includes(q) &&
        !rec.name.toLowerCase().includes(q) &&
        !rec.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [records, buFilter, searchQuery]);

  const totals = useMemo(() => {
    return deptSummaries.reduce(
      (acc, d) => ({
        staff: acc.staff + d.activeStaff,
        basic: acc.basic + d.estBasicPool,
        ot: acc.ot + d.novOt,
        statutory: acc.statutory + d.estStatutory,
        gross: acc.gross + d.grossCost,
      }),
      { staff: 0, basic: 0, ot: 0, statutory: 0, gross: 0 },
    );
  }, [deptSummaries]);

  const otSharePct = totals.gross > 0 ? (totals.ot / totals.gross) * 100 : 0;

  const handleExport = () => {
    exportFullHrCsv(filteredEmployees, buFilter);
    setExportToast(`Laporan Penuh HR (${buFilter}) dimuat turun sebagai CSV.`);
  };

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
              Laporan Penuh HR — Gaji, Elaun &amp; OT (Sulit)
            </h1>
            <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
              Paparan dalaman HR Korporat merangkumi Gaji Pokok, potongan KWSP/PERKESO/PCB dan jumlah kos OT Nov 2026
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface-container-lowest text-primary rounded border border-outline-variant hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              download
            </span>
            <span className="font-label text-[13px] font-semibold">
              Eksport Laporan Penuh HR
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDeptAdminPreview('STMB', 'Technical Operations')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded border border-primary hover:bg-navy-hover transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              lock_person
            </span>
            <span className="font-label text-[13px] font-semibold">
              Sediakan Paparan Admin Jabatan
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 flex flex-col gap-4">
        {exportToast && (
          <div
            role="status"
            className="bg-success-container border border-success-border rounded-md px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-on-success-container">
              <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-[13px] font-semibold">{exportToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportToast(null)}
              aria-label="Tutup notifikasi"
              className="text-on-success-container hover:text-success p-1 rounded"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        {/* 4 Confidential HR KPIs */}
        <section
          aria-label="Metrik Laporan Penuh HR"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        >
          <article className="bg-info-container border border-info-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-info-container">
              Jumlah Kos Gaji &amp; OT Nov
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-info-container tabular-nums">
              {formatRm(totals.gross)}
            </span>
          </article>

          <article className="bg-warning-container border border-warning-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-warning-container">
              Nisbah OT drpd Gaji Kasar
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-warning-container tabular-nums">
              {otSharePct.toFixed(1)}%
            </span>
          </article>

          <article className="bg-secondary-container border border-secondary-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-secondary-container">
              Jumlah Kos OT Semua BU
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-secondary-container tabular-nums">
              {formatRm(totals.ot)}
            </span>
          </article>

          <article className="bg-tertiary-container border border-tertiary-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-tertiary-container">
              Potongan Berkanun (KWSP/PCB)
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-tertiary-container tabular-nums">
              {formatRm(totals.statutory)}
            </span>
          </article>
        </section>

        {/* Controls */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded">
              <button
                type="button"
                onClick={() => setViewMode('DEPT')}
                className={`px-3 py-1 rounded text-[12px] font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'DEPT'
                    ? 'bg-surface-container-lowest text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Ringkasan Jabatan
              </button>
              <button
                type="button"
                onClick={() => setViewMode('STAFF')}
                className={`px-3 py-1 rounded text-[12px] font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'STAFF'
                    ? 'bg-surface-container-lowest text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Lejar Terperinci Staf
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="hr-bu-filter"
                className="font-label text-[12px] font-medium text-on-surface-variant"
              >
                Business Unit:
              </label>
              <select
                id="hr-bu-filter"
                value={buFilter}
                onChange={(e) => setBuFilter(e.target.value as 'ALL' | BusinessUnitCode)}
                className="bg-surface-container-lowest border border-outline-variant rounded px-3 py-1.5 font-label text-[12px] font-medium text-on-surface focus:border-primary"
              >
                <option value="ALL">Semua BU</option>
                {BUSINESS_UNITS.map((unit) => (
                  <option key={unit.code} value={unit.code}>
                    {unit.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-warning-container text-on-warning-container border border-warning-border">
            <span className="material-symbols-outlined text-[15px] text-warning" aria-hidden="true">
              admin_panel_settings
            </span>
            <span className="font-label text-[12px] font-medium">
              Akses Sulit HR Korporat — Mengandungi Gaji Pokok &amp; Potongan
            </span>
          </div>
        </section>

        {/* Department Summary vs Staff Ledger */}
        {viewMode === 'DEPT' ? (
          <section aria-label="Ringkasan Payroll Mengikut Jabatan">
            <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-primary text-on-primary">
                    <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                      BU · Jabatan
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Staf Aktif
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Gaji Pokok
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Elaun Tetap
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Kos OT Nov
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Nisbah OT
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Jumlah Kos Kasar
                    </th>
                    <th className="px-3 py-2 font-label text-[11px] font-semibold whitespace-nowrap">
                      Tindakan Kongsi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {deptSummaries.map((d) => (
                    <tr
                      key={`${d.bu}-${d.department}`}
                      className="bg-surface-container-lowest hover:bg-primary-container transition-colors"
                    >
                      <td className="px-3 py-2 border-r border-outline-variant font-label text-[12px] font-semibold text-on-surface whitespace-nowrap">
                        {d.bu} · {d.department}
                      </td>
                      <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                        {d.activeStaff}
                      </td>
                      <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                        {formatRm(d.estBasicPool)}
                      </td>
                      <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                        {formatRm(d.estFixedAllowance)}
                      </td>
                      <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] font-semibold text-primary tabular-nums whitespace-nowrap">
                        {formatRm(d.novOt)}
                      </td>
                      <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] text-secondary tabular-nums whitespace-nowrap">
                        {d.otRatio.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
                        {formatRm(d.grossCost)}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenDeptAdminPreview(d.bu, d.department)}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
                        >
                          <span>Pratonton OT Jabatan</span>
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            arrow_forward
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section aria-label="Lejar Terperinci Pekerja" className="flex flex-col gap-2">
            <div className="flex justify-end">
              <div className="relative min-w-[260px]">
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
                  placeholder="Cari nama, ID staf atau jabatan..."
                  aria-label="Cari pekerja dalam lejar penuh HR"
                  className="w-full pl-9 pr-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-[12px] text-on-surface focus:border-primary"
                />
              </div>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-primary text-on-primary">
                    <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                      ID · Nama
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                      BU · Jabatan
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Gaji Pokok
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Elaun Tetap
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Jumlah OT
                    </th>
                    <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      KWSP / PERKESO / PCB
                    </th>
                    <th className="px-3 py-2 text-right font-label text-[11px] font-semibold whitespace-nowrap">
                      Gaji Bersih
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredEmployees.map((rec) => {
                    const totalOt =
                      rec.normalOffDayOt +
                      rec.restDayOt +
                      rec.excessRestDayOt +
                      rec.fixedOtRd +
                      rec.mealAllowance;
                    const deductions = rec.epfEmployee + rec.socsoEis + rec.pcbTax;
                    const netSalary =
                      rec.basicSalary + rec.fixedAllowance + totalOt - deductions;
                    return (
                      <tr
                        key={rec.id}
                        className="bg-surface-container-lowest hover:bg-primary-container transition-colors"
                      >
                        <td className="px-3 py-2 border-r border-outline-variant whitespace-nowrap">
                          <span className="font-label text-[12px] font-semibold text-on-surface block">
                            {rec.name}
                          </span>
                          <span className="font-mono text-[11px] text-primary">
                            {rec.id}
                          </span>
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant font-body text-[12px] text-on-surface-variant whitespace-nowrap">
                          {rec.bu} · {rec.department}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                          {formatRm(rec.basicSalary)}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] tabular-nums whitespace-nowrap">
                          {formatRm(rec.fixedAllowance)}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] font-semibold text-primary tabular-nums whitespace-nowrap">
                          {formatRm(totalOt)}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] text-error tabular-nums whitespace-nowrap">
                          -{formatRm(deductions)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-[12px] font-semibold text-success tabular-nums whitespace-nowrap">
                          {formatRm(netSalary)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
