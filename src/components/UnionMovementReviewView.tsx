import React, { useMemo, useState } from 'react';
import { BUSINESS_UNITS } from '../data/payrollData';
import {
  BusinessUnitCode,
  EmployeePayrollRecord,
  ReviewStatus,
  UnionStatus,
} from '../types/payroll';
import { formatRm } from '../utils/exportCsv';

interface UnionMovementReviewViewProps {
  records: EmployeePayrollRecord[];
  onUpdateRecord: (id: string, patch: Partial<EmployeePayrollRecord>) => void;
  onApproveAllPending: () => void;
  onProceedToReport: () => void;
  onOpenMobileNav: () => void;
}

export const UnionMovementReviewView: React.FC<UnionMovementReviewViewProps> = ({
  records,
  onUpdateRecord,
  onApproveAllPending,
  onProceedToReport,
  onOpenMobileNav,
}) => {
  const [filterTab, setFilterTab] = useState<
    'ALL' | 'PENDING' | 'MOVEMENT' | 'UNION'
  >('ALL');
  const [buFilter, setBuFilter] = useState<'ALL' | BusinessUnitCode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const pendingCount = records.filter((r) => r.reviewStatus === 'Perlu Semakan').length;
  const approvedCount = records.filter((r) => r.reviewStatus === 'Disahkan').length;
  const unionCount = records.filter(
    (r) => r.unionStatus === 'KSMB' || r.unionStatus === 'NUJ',
  ).length;
  const movementCount = records.filter(
    (r) => r.movementType !== 'Tiada Pergerakan',
  ).length;

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (filterTab === 'PENDING' && rec.reviewStatus !== 'Perlu Semakan') return false;
      if (filterTab === 'MOVEMENT' && rec.movementType === 'Tiada Pergerakan')
        return false;
      if (
        filterTab === 'UNION' &&
        rec.unionStatus === 'Bukan Kesatuan (Eksekutif)'
      )
        return false;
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
  }, [records, filterTab, buFilter, searchQuery]);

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
              Semakan Kesatuan &amp; Pergerakan Staf
            </h1>
            <span className="font-body text-[12px] leading-[16px] text-on-surface-variant">
              Sahkan keahlian kesatuan (KSMB / NUJ), kenaikan pangkat, pertukaran jabatan, dan kelayakan OT bulan Nov 2026
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onApproveAllPending}
            disabled={pendingCount === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface-container-lowest text-primary rounded border border-outline-variant hover:bg-surface-container-low disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              done_all
            </span>
            <span className="font-label text-[13px] font-semibold">
              Sahkan Semua Tertunggak ({pendingCount})
            </span>
          </button>

          <button
            type="button"
            onClick={onProceedToReport}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded border border-primary hover:bg-navy-hover transition-colors whitespace-nowrap shrink-0"
          >
            <span className="font-label text-[13px] font-semibold">
              Jana Laporan Penuh HR
            </span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 flex flex-col gap-4">
        {/* 4 Summary KPIs */}
        <section
          aria-label="Metrik Semakan Kesatuan dan Pergerakan"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        >
          <article className="bg-warning-container border border-warning-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-warning-container">
              Perlu Semakan HR
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-warning-container tabular-nums">
              {pendingCount} kes
            </span>
          </article>

          <article className="bg-secondary-container border border-secondary-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-secondary-container">
              Telah Disahkan
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-secondary-container tabular-nums">
              {approvedCount} / {records.length}
            </span>
          </article>

          <article className="bg-info-container border border-info-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-info-container">
              Ahli Kesatuan (KSMB / NUJ)
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-info-container tabular-nums">
              {unionCount} orang
            </span>
          </article>

          <article className="bg-tertiary-container border border-tertiary-border rounded-md p-4 flex flex-col justify-between gap-1">
            <span className="font-label text-[12px] font-medium text-on-tertiary-container">
              Pergerakan Bulan Ini
            </span>
            <span className="font-display text-[28px] leading-[34px] font-bold text-on-tertiary-container tabular-nums">
              {movementCount} staf
            </span>
          </article>
        </section>

        {/* Controls */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-container-low rounded">
            {[
              { id: 'ALL', label: 'Semua Rekod' },
              { id: 'PENDING', label: `Perlu Semakan (${pendingCount})` },
              { id: 'MOVEMENT', label: 'Ada Pergerakan' },
              { id: 'UNION', label: 'Ahli Kesatuan' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id as typeof filterTab)}
                className={`px-3 py-1 rounded text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filterTab === tab.id
                    ? 'bg-surface-container-lowest text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Tapis Business Unit"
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

            <div className="relative min-w-[220px]">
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
                placeholder="Cari staf atau jabatan..."
                aria-label="Cari staf dalam semakan kesatuan"
                className="w-full pl-9 pr-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-[12px] text-on-surface focus:border-primary"
              />
            </div>
          </div>
        </section>

        {/* Review Table */}
        <section aria-label="Jadual Semakan Kesatuan dan Pergerakan">
          <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-primary text-on-primary">
                  <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                    ID · Nama Staf
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                    BU · Jabatan &amp; Gred
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                    Status Kesatuan
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active font-label text-[11px] font-semibold whitespace-nowrap">
                    Pergerakan Bulan Ini
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active text-right font-label text-[11px] font-semibold whitespace-nowrap">
                    Tuntutan OT
                  </th>
                  <th className="px-3 py-2 border-r border-navy-active text-center font-label text-[11px] font-semibold whitespace-nowrap">
                    Layak OT
                  </th>
                  <th className="px-3 py-2 font-label text-[11px] font-semibold whitespace-nowrap">
                    Status Semakan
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
                      Tiada rekod ditemui untuk penapis yang dipilih.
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
                        <td className="px-3 py-2 border-r border-outline-variant whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-label text-[12px] font-semibold text-on-surface">
                              {rec.name}
                            </span>
                            <span className="font-mono text-[11px] text-primary">
                              {rec.id}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-label text-[12px] text-on-surface">
                              {rec.bu} · {rec.department}
                            </span>
                            <span className="font-body text-[11px] text-on-surface-variant">
                              {rec.grade}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant whitespace-nowrap">
                          <select
                            aria-label={`Status kesatuan untuk ${rec.name}`}
                            value={rec.unionStatus}
                            onChange={(e) =>
                              onUpdateRecord(rec.id, {
                                unionStatus: e.target.value as UnionStatus,
                              })
                            }
                            className="bg-surface-container-lowest border border-outline-variant rounded px-2 py-1 text-[12px] text-on-surface focus:border-primary"
                          >
                            <option value="KSMB">KSMB</option>
                            <option value="NUJ">NUJ</option>
                            <option value="Bukan Kesatuan (Eksekutif)">
                              Bukan Kesatuan (Eksekutif)
                            </option>
                          </select>
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant">
                          <div className="flex flex-col gap-0.5">
                            <span
                              className={`font-label text-[12px] font-medium ${
                                rec.movementType === 'Tiada Pergerakan'
                                  ? 'text-on-surface-variant'
                                  : 'text-warning font-semibold'
                              }`}
                            >
                              {rec.movementType}
                            </span>
                            {rec.notes && (
                              <span className="font-body text-[11px] text-on-surface-variant max-w-[240px] truncate" title={rec.notes}>
                                {rec.notes}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-right font-mono text-[12px] font-semibold text-primary tabular-nums whitespace-nowrap">
                          {formatRm(totalOt)}
                        </td>
                        <td className="px-3 py-2 border-r border-outline-variant text-center">
                          <input
                            type="checkbox"
                            aria-label={`Kelayakan OT untuk ${rec.name}`}
                            checked={rec.otEligible}
                            onChange={(e) =>
                              onUpdateRecord(rec.id, { otEligible: e.target.checked })
                            }
                            className="h-4 w-4 rounded border-outline text-primary focus:ring-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <select
                            aria-label={`Status semakan untuk ${rec.name}`}
                            value={rec.reviewStatus}
                            onChange={(e) =>
                              onUpdateRecord(rec.id, {
                                reviewStatus: e.target.value as ReviewStatus,
                              })
                            }
                            className={`rounded px-2 py-1 text-[12px] font-semibold border focus:border-primary ${
                              rec.reviewStatus === 'Disahkan'
                                ? 'bg-success-container text-on-success-container border-success-border'
                                : rec.reviewStatus === 'Perlu Semakan'
                                  ? 'bg-warning-container text-on-warning-container border-warning-border'
                                  : 'bg-error-container text-on-error-container border-outline-variant'
                            }`}
                          >
                            <option value="Disahkan">Disahkan</option>
                            <option value="Perlu Semakan">Perlu Semakan</option>
                            <option value="Tahan Sementara">Tahan Sementara</option>
                          </select>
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
