export type WorkflowStepId =
  | 'upload-merge'
  | 'union-movement'
  | 'hr-full-report'
  | 'share-dept-admin';

export type BusinessUnitCode = 'STMB' | 'NSTP' | 'MTV' | 'OMN';

export interface MonthlyOtRow {
  month: string;
  normalOffDay: number;
  restDay: number;
  excessRestDay: number;
  fixedOtRd: number;
  mealAllowance: number;
  totalOtRm: number;
  totalOtHours: number;
  isCurrentMonth?: boolean;
}

export interface DepartmentOtMatrix {
  bu: BusinessUnitCode;
  department: string;
  activeStaff: number;
  deptAdminName: string;
  deptAdminEmail: string;
  monthlyRows: MonthlyOtRow[];
}

export type UnionStatus = 'KSMB' | 'NUJ' | 'Bukan Kesatuan (Eksekutif)';
export type MovementType =
  | 'Tiada Pergerakan'
  | 'Kenaikan Pangkat'
  | 'Pindah Jabatan'
  | 'Staf Baru'
  | 'Tamat Kontrak / Berhenti';

export type ReviewStatus = 'Disahkan' | 'Perlu Semakan' | 'Tahan Sementara';

export interface EmployeePayrollRecord {
  id: string;
  name: string;
  bu: BusinessUnitCode;
  department: string;
  grade: string;
  basicSalary: number;
  fixedAllowance: number;
  normalOffDayOt: number;
  restDayOt: number;
  excessRestDayOt: number;
  fixedOtRd: number;
  mealAllowance: number;
  otHours: number;
  epfEmployee: number;
  socsoEis: number;
  pcbTax: number;
  unionStatus: UnionStatus;
  movementType: MovementType;
  otEligible: boolean;
  reviewStatus: ReviewStatus;
  matchStatus: 'Padan' | 'Rekod Baru' | 'Perlu Semakan ID';
  notes?: string;
}

export interface UploadedSourceFile {
  id: string;
  slot: 'master-payroll' | 'ot-attendance';
  fileName: string;
  uploadedAt: string;
  rowCount: number;
  totalAmountRm: number;
  sourceSystem: string;
}

export interface DeptShareLog {
  id: string;
  bu: BusinessUnitCode;
  department: string;
  recipientEmail: string;
  sharedBy: string;
  sharedAt: string;
  expiresInDays: number;
  accessCode: string;
  shareUrl: string;
}
