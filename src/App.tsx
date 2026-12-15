import { useEffect, useState } from 'react';
import { HrFullReportView } from './components/HrFullReportView';
import { ShareToDeptAdminView } from './components/ShareToDeptAdminView';
import { Sidebar } from './components/Sidebar';
import { UnionMovementReviewView } from './components/UnionMovementReviewView';
import { UploadAndMergeView } from './components/UploadAndMergeView';
import {
  INITIAL_DEPT_MATRICES,
  INITIAL_EMPLOYEE_RECORDS,
  INITIAL_SHARE_LOGS,
  INITIAL_UPLOADED_FILES,
} from './data/payrollData';
import {
  BusinessUnitCode,
  DeptShareLog,
  EmployeePayrollRecord,
  UploadedSourceFile,
  WorkflowStepId,
} from './types/payroll';

const STORAGE_KEYS = {
  files: 'paygrid_uploaded_files_v1',
  employees: 'paygrid_employee_records_v1',
  shareLogs: 'paygrid_share_logs_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeStep, setActiveStep] = useState<WorkflowStepId>('share-dept-admin');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [selectedBu, setSelectedBu] = useState<BusinessUnitCode>('STMB');
  const [selectedDepartment, setSelectedDepartment] = useState('Technical Operations');

  const [uploadedFiles, setUploadedFiles] = useState<UploadedSourceFile[]>(() =>
    loadStored(STORAGE_KEYS.files, INITIAL_UPLOADED_FILES),
  );
  const [employeeRecords, setEmployeeRecords] = useState<EmployeePayrollRecord[]>(() =>
    loadStored(STORAGE_KEYS.employees, INITIAL_EMPLOYEE_RECORDS),
  );
  const [shareLogs, setShareLogs] = useState<DeptShareLog[]>(() =>
    loadStored(STORAGE_KEYS.shareLogs, INITIAL_SHARE_LOGS),
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.files, JSON.stringify(uploadedFiles));
    } catch {
      // Ignore storage quota errors
    }
  }, [uploadedFiles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.employees, JSON.stringify(employeeRecords));
    } catch {
      // Ignore storage quota errors
    }
  }, [employeeRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shareLogs, JSON.stringify(shareLogs));
    } catch {
      // Ignore storage quota errors
    }
  }, [shareLogs]);

  const pendingReviewCount = employeeRecords.filter(
    (r) => r.reviewStatus === 'Perlu Semakan',
  ).length;

  const handleReplaceFile = (
    slot: 'master-payroll' | 'ot-attendance',
    file: UploadedSourceFile,
  ) => {
    setUploadedFiles((prev) => prev.map((f) => (f.slot === slot ? file : f)));
  };

  const handleAddParsedRecords = (newRecords: EmployeePayrollRecord[]) => {
    setEmployeeRecords((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const uniqueNew = newRecords.filter((r) => !existingIds.has(r.id));
      return [...uniqueNew, ...prev];
    });
  };

  const handleUpdateEmployeeRecord = (
    id: string,
    patch: Partial<EmployeePayrollRecord>,
  ) => {
    setEmployeeRecords((prev) =>
      prev.map((rec) => (rec.id === id ? { ...rec, ...patch } : rec)),
    );
  };

  const handleApproveAllPending = () => {
    setEmployeeRecords((prev) =>
      prev.map((rec) =>
        rec.reviewStatus === 'Perlu Semakan'
          ? { ...rec, reviewStatus: 'Disahkan' }
          : rec,
      ),
    );
  };

  const handleCreateShareLog = (log: DeptShareLog) => {
    setShareLogs((prev) => [log, ...prev]);
  };

  const handleOpenDeptAdminPreview = (bu: BusinessUnitCode, department: string) => {
    setSelectedBu(bu);
    setSelectedDepartment(department);
    setActiveStep('share-dept-admin');
  };

  return (
    <div className="min-h-screen flex bg-surface">
      <Sidebar
        activeStep={activeStep}
        onSelectStep={setActiveStep}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        pendingReviewCount={pendingReviewCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {activeStep === 'upload-merge' && (
        <UploadAndMergeView
          files={uploadedFiles}
          records={employeeRecords}
          onReplaceFile={handleReplaceFile}
          onAddParsedRecords={handleAddParsedRecords}
          onProceedToReview={() => setActiveStep('union-movement')}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
      )}

      {activeStep === 'union-movement' && (
        <UnionMovementReviewView
          records={employeeRecords}
          onUpdateRecord={handleUpdateEmployeeRecord}
          onApproveAllPending={handleApproveAllPending}
          onProceedToReport={() => setActiveStep('hr-full-report')}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
      )}

      {activeStep === 'hr-full-report' && (
        <HrFullReportView
          matrices={INITIAL_DEPT_MATRICES}
          records={employeeRecords}
          onOpenDeptAdminPreview={handleOpenDeptAdminPreview}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
      )}

      {activeStep === 'share-dept-admin' && (
        <ShareToDeptAdminView
          matrices={INITIAL_DEPT_MATRICES}
          selectedBu={selectedBu}
          selectedDepartment={selectedDepartment}
          onSelectBu={setSelectedBu}
          onSelectDepartment={setSelectedDepartment}
          shareLogs={shareLogs}
          onCreateShareLog={handleCreateShareLog}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
      )}
    </div>
  );
}
