import { useState } from 'react';
import { LayoutDashboard, Grid3X3, Users, ScrollText, BookOpen, Settings, Plane, FileSpreadsheet, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppData } from '@/lib/store';
import { computePersonnelStatuses, todayStr } from '@/lib/qualification';

function AlertBanner() {
  const data = useAppData();
  const today = todayStr();
  const expiredRows = data.personnel.flatMap((p) =>
    computePersonnelStatuses(p, data.exercises, data.logs, data.settings.yellowDays, today)
      .filter((s) => s.status === 'expired'));
  const expiredPeople = new Set(
    data.personnel
      .filter((p) => computePersonnelStatuses(p, data.exercises, data.logs, data.settings.yellowDays, today)
        .some((s) => s.status === 'expired'))
      .map((p) => p.id),
  ).size;
  if (!data.settings.showAlertBanner || expiredRows.length === 0) return null;
  return (
    <div className="bg-red-600 text-white px-4 py-2.5 text-sm font-medium flex items-center gap-2">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      CẢNH BÁO: {expiredRows.length} lượt khoa mục ĐÃ QUÁ GIÃN CÁCH thuộc {expiredPeople} PC, TVTB — kiểm tra "Tổng quan" hoặc "Giãn cách bay" để xử lý ngay.
    </div>
  );
}

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'matrix', label: 'Giãn cách bay', icon: Grid3X3 },
  { id: 'personnel', label: 'Hồ sơ PC, TVTB', icon: Users },
  { id: 'logs', label: 'Nhật ký bay', icon: ScrollText },
  { id: 'exercises', label: 'Khoa mục bay', icon: BookOpen },
  { id: 'excel', label: 'Excel & Sao lưu', icon: FileSpreadsheet },
  { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]['id'];

interface ShellProps {
  active: NavId;
  onNavigate: (id: NavId) => void;
  children: React.ReactNode;
}

export function AppShell({ active, onNavigate, children }: ShellProps) {
  const [openMobile, setOpenMobile] = useState(false);
  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card">
        <div className="flex items-center gap-2 px-4 h-16 border-b">
          <Plane className="h-6 w-6 text-primary" />
          <div>
            <div className="font-bold leading-tight">Quản lý PC, TVTB</div>
            <div className="text-xs text-muted-foreground">Trình độ & giãn cách bay</div>
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={cn(
                'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                active === id ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'text-foreground/80',
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>
        <div className="p-4 text-xs text-muted-foreground border-t">
          Dữ liệu lưu trên máy này (offline). Hãy xuất dữ liệu định kỳ để dự phòng.
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed inset-x-0 top-0 z-30 bg-card border-b">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-2">
            <Plane className="h-5 w-5 text-primary" />
            <span className="font-bold">Quản lý PC, TVTB</span>
          </div>
          <button
            className="p-2 rounded-md hover:bg-accent"
            onClick={() => setOpenMobile(!openMobile)}
            aria-label="Mở menu"
          >
            <LayoutDashboard className="h-5 w-5" />
          </button>
        </div>
        {openMobile && (
          <nav className="border-t bg-card p-2 space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { onNavigate(id); setOpenMobile(false); }}
                className={cn(
                  'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium',
                  active === id ? 'bg-primary text-primary-foreground' : 'hover:bg-accent',
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>
        )}
        <div className="md:hidden"><AlertBanner /></div>
      </div>

      <main className="flex-1 md:ml-0 pt-14 md:pt-0">
        <div className="hidden md:block"><AlertBanner /></div>
        <div className="p-4 md:p-6 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
