import React from 'react';
import { WorkflowStepId } from '../types/payroll';

interface SidebarProps {
  activeStep: WorkflowStepId;
  onSelectStep: (step: WorkflowStepId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  pendingReviewCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: WorkflowStepId;
  label: string;
  icon: string;
}[] = [
  { id: 'upload-merge', label: '1. Upload & Merge', icon: 'upload_file' },
  {
    id: 'union-movement',
    label: '2. Union & Movement Review',
    icon: 'group_add',
  },
  { id: 'hr-full-report', label: '3. HR Full Report', icon: 'analytics' },
  {
    id: 'share-dept-admin',
    label: '4. Share to Dept Admin',
    icon: 'lock_person',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeStep,
  onSelectStep,
  collapsed,
  onToggleCollapse,
  pendingReviewCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: WorkflowStepId) => {
    onSelectStep(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-on-surface/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        id="sidebar"
        aria-label="Navigasi Aliran Kerja PayGrid HR"
        className={`fixed inset-y-0 left-0 z-40 lg:static min-h-screen bg-primary text-on-primary flex flex-col justify-between shrink-0 transition-all duration-150 ease-out ${
          collapsed ? 'w-16' : 'w-60'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col gap-4 p-4">
          <div
            className={`flex items-center pb-3 border-b border-navy-active ${
              collapsed ? 'justify-center' : 'justify-between gap-2'
            }`}
          >
            {!collapsed && (
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded bg-navy-active flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-on-primary text-[18px]"
                    aria-hidden="true"
                  >
                    grid_on
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-headline text-[15px] font-semibold text-on-primary leading-tight whitespace-nowrap truncate">
                    PayGrid HR
                  </span>
                  <span className="font-label text-[11px] font-semibold tracking-[0.25px] text-primary-container whitespace-nowrap truncate">
                    Payroll &amp; OT Malaysia
                  </span>
                </div>
              </div>
            )}

            <button
              id="sidebar-toggle"
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Besarkan bar sisi' : 'Kecilkan bar sisi'}
              title={collapsed ? 'Besarkan bar sisi' : 'Kecilkan bar sisi'}
              className="p-1.5 rounded text-primary-container hover:bg-navy-active hover:text-on-primary transition-colors duration-150 shrink-0"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                {collapsed ? 'dock_to_right' : 'dock_to_left'}
              </span>
            </button>
          </div>

          <nav aria-label="Aliran Kerja Payroll" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeStep === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-colors duration-150 ${
                    collapsed ? 'justify-center px-0' : ''
                  } ${
                    isActive
                      ? 'bg-navy-active text-on-primary'
                      : 'text-primary-container hover:bg-navy-hover hover:text-on-primary'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[18px] shrink-0"
                    style={
                      isActive ? { fontVariationSettings: "'FILL' 1" } : undefined
                    }
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="flex-1 flex items-center justify-between gap-2 min-w-0">
                      <span
                        className={`font-label whitespace-nowrap truncate ${
                          isActive
                            ? 'text-[13px] font-semibold'
                            : 'text-[12px] font-medium'
                        }`}
                      >
                        {item.label}
                      </span>
                      {item.id === 'union-movement' && pendingReviewCount > 0 && (
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-warning-border shrink-0">
                          {pendingReviewCount}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className={`p-4 border-t border-navy-active flex items-center gap-2 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-navy-active flex items-center justify-center shrink-0 font-label text-[12px] font-semibold text-on-primary">
            NA
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-label text-[12px] font-medium text-on-primary whitespace-nowrap truncate">
                Nurul Ain
              </span>
              <span className="font-body text-[12px] text-primary-container whitespace-nowrap truncate">
                HR Korporat
              </span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
