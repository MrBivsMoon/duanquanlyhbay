import { useMemo, useState } from 'react';
import { AlertTriangle, Clock, CheckCircle2, Users, CalendarPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppData } from '@/lib/store';
import {
  computePersonnelStatuses, STATUS_LABEL, todayStr, formatVN,
  type StatusKey, type QualStatus,
} from '@/lib/qualification';
import { statusColor } from '@/components/StatusBadge';
import { QuickFlightDialog } from '@/components/QuickFlightDialog';
import type { Personnel } from '@/lib/types';

interface AlertRow {
  person: Personnel;
  exerciseId: string;
  exerciseName: string;
  expiry: string | null;
  lastDate: string | null;
  days: number | null;
  status: StatusKey;
}

type RoleFilter = 'all' | 'pilot' | 'crew' | 'commander';
type StatusFilter = 'all' | 'expired' | 'warning';

export function DashboardPage() {
  const data = useAppData();
  const today = todayStr();
  const [unitFilter, setUnitFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dialogPerson, setDialogPerson] = useState<Personnel | null>(null);
  const [dialogExercise, setDialogExercise] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);

  const activeExercises = data.exercises.filter((e) => e.active);

  const allAlerts = useMemo(() => {
    const rows: AlertRow[] = [];
    for (const p of data.personnel) {
      const list = computePersonnelStatuses(p, activeExercises, data.logs, data.settings.yellowDays, today);
      for (const s of list) {
        if (s.status !== 'expired' && s.status !== 'warning') continue;
        const ex = data.exercises.find((e) => e.id === s.exerciseId);
        rows.push({
          person: p,
          exerciseId: s.exerciseId,
          exerciseName: ex ? `${ex.code} - ${ex.name}` : '—',
          expiry: s.expiryDate,
          lastDate: s.lastPassDate,
          days: s.daysRemaining,
          status: s.status,
        });
      }
    }
    rows.sort((a, b) => (a.days ?? 0) - (b.days ?? 0));
    return rows;
  }, [data, activeExercises, today]);

  const filtered = allAlerts.filter((a) => {
    if (unitFilter !== 'all' && a.person.unitId !== unitFilter) return false;
    if (roleFilter !== 'all' && !a.person.roleIds.includes(
      roleFilter === 'commander' ? 'r6' : roleFilter === 'pilot' ? 'r1' : 'r2',
    )) return false;
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    return true;
  });

  const totals = { expired: 0, warning: 0, ok: 0, none: 0 };
  const activePersonnel = data.personnel.filter((p) => p.status === 'active');
  for (const p of activePersonnel) {
    const list = computePersonnelStatuses(p, activeExercises, data.logs, data.settings.yellowDays, today);
    for (const s of list) {
      if (s.status === 'expired') totals.expired += 1;
      else if (s.status === 'warning') totals.warning += 1;
      else if (s.status === 'ok') totals.ok += 1;
      else totals.none += 1;
    }
  }

  const openQuickFlight = (person: Personnel, exerciseId?: string) => {
    setDialogPerson(person);
    setDialogExercise(exerciseId);
    setDialogOpen(true);
  };

  const kpis: { label: string; value: number; icon: React.ElementType; cls: string; sub: string }[] = [
    { label: 'PC, TVTB đang hoạt động', value: activePersonnel.length, icon: Users, cls: 'text-primary', sub: `tổng ${data.personnel.length} hồ sơ` },
    { label: 'Đang an toàn (Xanh)', value: totals.ok, icon: CheckCircle2, cls: 'text-emerald-600', sub: 'lượt khoa mục còn hạn' },
    { label: 'Sắp hết hạn (Vàng)', value: totals.warning, icon: Clock, cls: 'text-amber-600', sub: `còn ≤ ${data.settings.yellowDays} ngày` },
    { label: 'Quá giãn cách (Đỏ)', value: totals.expired, icon: AlertTriangle, cls: 'text-red-600', sub: 'lượt khoa mục hết hạn' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tổng quan & Cảnh báo</h1>
        <p className="text-sm text-muted-foreground">Cập nhật hôm nay {formatVN(today)}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, cls, sub }) => (
          <Card key={label} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className={`h-5 w-5 ${cls}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${cls}`}>{value}</div>
              <div className="text-xs text-muted-foreground mt-1">{sub}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">
            Cảnh báo ưu tiên ({filtered.length})
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Sắp xếp theo số ngày còn lại tăng dần — nguy cấp nhất lên trên cùng
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <Select value={unitFilter} onValueChange={setUnitFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả đơn vị</SelectItem>
                {data.units.filter((u) => u.active).map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as RoleFilter)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi vai trò</SelectItem>
                <SelectItem value="pilot">Phi công (lái chính)</SelectItem>
                <SelectItem value="crew">TVTB (lái phụ / cơ giới)</SelectItem>
                <SelectItem value="commander">Chỉ huy bay</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Đỏ + Vàng</SelectItem>
                <SelectItem value="expired">Chỉ xem Đỏ</SelectItem>
                <SelectItem value="warning">Chỉ xem Vàng</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Không có cảnh báo nào phù hợp bộ lọc. Tình hình giãn cách tốt.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Nhân sự</th>
                    <th className="text-left px-3 py-2 font-medium">Khoa mục</th>
                    <th className="text-left px-3 py-2 font-medium">Bay gần nhất</th>
                    <th className="text-left px-3 py-2 font-medium">Hết hạn</th>
                    <th className="text-left px-3 py-2 font-medium">Trạng thái</th>
                    <th className="px-3 py-2 w-16 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a, i) => (
                    <tr key={`${a.person.id}-${a.exerciseName}-${i}`} className="border-t hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <div className="font-medium">{a.person.fullName}</div>
                        <div className="text-xs text-muted-foreground">
                          {a.person.code} · {data.units.find((u) => u.id === a.person.unitId)?.name ?? '—'}
                        </div>
                      </td>
                      <td className="px-3 py-2">{a.exerciseName}</td>
                      <td className="px-3 py-2">{formatVN(a.lastDate)}</td>
                      <td className="px-3 py-2">{formatVN(a.expiry)}</td>
                      <td className="px-3 py-2">
                        <span
                          className="inline-block rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap"
                          style={{
                            borderColor: statusColor(a.status, data.settings),
                            color: statusColor(a.status, data.settings),
                            backgroundColor: statusColor(a.status, data.settings) + '14',
                          }}
                        >
                          {(a.days ?? 0) <= 0
                            ? `Quá ${Math.abs(a.days ?? 0)} ngày`
                            : `Còn ${a.days} ngày`}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openQuickFlight(a.person, a.exerciseId)}
                        >
                          <CalendarPlus className="h-4 w-4 mr-1" /> Cập nhật ngày bay
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <QuickFlightDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        person={dialogPerson}
        initialExerciseId={dialogExercise}
      />
    </div>
  );
}
