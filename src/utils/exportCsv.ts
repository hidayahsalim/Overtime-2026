import { DepartmentOtMatrix, EmployeePayrollRecord } from '../types/payroll';

export function formatRm(amount: number): string {
  return `RM ${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatHours(hours: number): string {
  return `${Math.round(hours).toLocaleString('en-US')} jam`;
}

export function computeYtdTotals(matrix: DepartmentOtMatrix) {
  return matrix.monthlyRows.reduce(
    (acc, row) => ({
      normalOffDay: acc.normalOffDay + row.normalOffDay,
      restDay: acc.restDay + row.restDay,
      excessRestDay: acc.excessRestDay + row.excessRestDay,
      fixedOtRd: acc.fixedOtRd + row.fixedOtRd,
      mealAllowance: acc.mealAllowance + row.mealAllowance,
      totalOtRm: acc.totalOtRm + row.totalOtRm,
      totalOtHours: acc.totalOtHours + row.totalOtHours,
    }),
    {
      normalOffDay: 0,
      restDay: 0,
      excessRestDay: 0,
      fixedOtRd: 0,
      mealAllowance: 0,
      totalOtRm: 0,
      totalOtHours: 0,
    },
  );
}

function triggerCsvDownload(filename: string, rows: (string | number)[][]) {
  const escapeCell = (cell: string | number) => {
    const str = String(cell);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' + rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportDeptOtCsv(matrix: DepartmentOtMatrix) {
  const ytd = computeYtdTotals(matrix);
  const headers = [
    'Business Unit',
    'Jabatan',
    'Bulan',
    'Normal / Off Day (RM)',
    'Rest Day (RM)',
    'Excess Rest Day (RM)',
    'Fixed OT (RD) (RM)',
    'Meal Allowance (RM)',
    'Jumlah OT (RM)',
    'Jumlah Jam OT',
  ];

  const dataRows = matrix.monthlyRows.map((row) => [
    matrix.bu,
    matrix.department,
    row.month,
    row.normalOffDay,
    row.restDay,
    row.excessRestDay,
    row.fixedOtRd,
    row.mealAllowance,
    row.totalOtRm,
    row.totalOtHours,
  ]);

  const ytdRow = [
    matrix.bu,
    matrix.department,
    'Jumlah YTD',
    ytd.normalOffDay,
    ytd.restDay,
    ytd.excessRestDay,
    ytd.fixedOtRd,
    ytd.mealAllowance,
    ytd.totalOtRm,
    ytd.totalOtHours,
  ];

  const slug = `${matrix.bu}_${matrix.department.replace(/[^a-zA-Z0-9]+/g, '_')}`;
  triggerCsvDownload(`PayGrid_OT_Terhad_${slug}_2026.csv`, [
    headers,
    ...dataRows,
    ytdRow,
  ]);
}

export function exportFullHrCsv(records: EmployeePayrollRecord[], label: string) {
  const headers = [
    'ID Staf',
    'Nama Pekerja',
    'BU',
    'Jabatan',
    'Gred',
    'Kesatuan',
    'Gaji Pokok (RM)',
    'Elaun Tetap (RM)',
    'Jumlah Kos OT (RM)',
    'Jam OT',
    'KWSP Pekerja (RM)',
    'PERKESO & SIP (RM)',
    'PCB (RM)',
    'Gaji Bersih (RM)',
    'Status Semakan',
  ];

  const rows = records.map((r) => {
    const totalOt =
      r.normalOffDayOt +
      r.restDayOt +
      r.excessRestDayOt +
      r.fixedOtRd +
      r.mealAllowance;
    const gross = r.basicSalary + r.fixedAllowance + totalOt;
    const deductions = r.epfEmployee + r.socsoEis + r.pcbTax;
    const net = gross - deductions;
    return [
      r.id,
      r.name,
      r.bu,
      r.department,
      r.grade,
      r.unionStatus,
      r.basicSalary,
      r.fixedAllowance,
      totalOt,
      r.otHours,
      r.epfEmployee,
      r.socsoEis,
      r.pcbTax,
      net,
      r.reviewStatus,
    ];
  });

  triggerCsvDownload(`PayGrid_Laporan_Penuh_HR_${label}_Nov2026.csv`, [
    headers,
    ...rows,
  ]);
}
