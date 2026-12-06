import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppData } from '@/lib/store';
import {
  computePersonnelStatuses, STATUS_LABEL, statusTextOf, formatVN,
  type StatusKey, type QualStatus,
} from '@/lib/qualification';
import { statusColor } from '@/components/StatusBadge';
import { QuickFlightDialog } from '@/components/QuickFlightDialog';
import type { Personnel } from '@/lib/types';

interface MatrixRow {
  person: Personnel;
  statuses: QualStatus[];
}

export function MatrixPage() {
  const data = useAppData();
  const [q, setQ] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [aircraftFilter, setAircraftFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'alert' | StatusKey>('all');
  const [dialogPerson, setDialogPerson] = useState<Personnel | null>(null);
  const [dialogExercise, setDialogExercise] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);

  const activeExercises = data.exercises.filter((e) => e.active);

  const rows = useMemo(() => {
    return data.personnel
      .map((p) => ({
        person: p,
        statuses: computePersonnelStatuses(p, activeExercises, data.logs, data.settings.yellowDays),
      }))
      .filter(({ person, statuses }) => {
        if (unitFilter !== 'all' && person.unitId !== unitFilter) return false;
        if (aircraftFilter !== 'all' && person.aircraftTypeId !== aircraftFilter) return false;
        if (levelFilter !== 'all' && person.levelId !== levelFilter) return false;
        if (statusFilter === 'alert') {
          if (!statuses.some((s) => s.status === 'expired' || s.status === 'warning')) return false;
        } else if (statusFilter !== 'all' && !statuses.some((s) => s.status === statusFilter)) {
          return false;
        }
        if (q) {
          const hay = `${person.code} ${person.fullName} ${person.rank}`.toLowerCase();
          if (!hay.includes(q.toLowerCase())) return false;
        }
        return true;
      });
  }, [data, activeExercises, q, unitFilter, aircraftFilter, levelFilter, statusFilter]);

  const openCell = (person: Personnel, s: QualStatus) => {
    setDialogPerson(person);
    setDialogExercise(s.exerciseId);
    setDialogOpen(true);
  };

  const roleName = (p: Personnel) =>
    p.roleIds
      .map((id) => data.roles.find((r) => r.id === id)?.name)
      .filter(Boolean)
      .join(', ') || '—';

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Ma trận giám sát giãn cách</h1>
        <p className="text-sm text-muted-foreground">
          Nhấp vào ô để xem lịch sử bay và cập nhật ngày bay mới
        </p>
      </div>

      <div className="grid gap-2 md:grid-cols-5">
        <div className="relative md:col-span-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Tìm tên, mã hiệu..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-8" />
        </div>
        <Select value={unitFilter} onValueChange={setUnitFilter}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả đơn vị</SelectItem>
            {data.units.filter((u) => u.active).map((u) => (
              <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={aircraftFilter} onValueChange={setAircraftFilter}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả loại máy bay</SelectItem>
            {data.aircraftTypes.filter((a) => a.active).map((a) => (
              <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả trình độ</SelectItem>
            {data.levels.filter((l) => l.active).map((l) => (
              <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as 'all' | 'alert' | StatusKey)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Mọi trạng thái</SelectItem>
            <SelectItem value="alert">Chỉ người có ô Đỏ/Vàng</SelectItem>
            <SelectItem value="expired">Chỉ ô Đỏ</SelectItem>
            <SelectItem value="warning">Chỉ ô Vàng</SelectItem>
            <SelectItem value="ok">Chỉ ô Xanh</SelectItem>
            <SelectItem value="none">Chỉ ô Xám</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-md border bg-card">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-muted/50">
              <th className="sticky left-0 z-10 bg-muted/95 backdrop-blur text-left px-3 py-2 font-medium border-r min-w-[240px]">
                Nhân sự
              </th>
              {activeExercises.map((e) => (
                <th key={e.id} className="px-2 py-2 font-medium text-center min-w-[130px] max-w-[150px]">
                  <div className="text-xs font-semibold">{e.code}</div>
                  <div className="text-[11px] font-normal text-muted-foreground leading-tight">{e.name}</div>
                  <div className="text-[10px] text-muted-foreground/70">giãn cách {e.defaultDays} ngày</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={activeExercises.length + 1} className="text-center py-8 text-muted-foreground">
                  Không có dữ liệu phù hợp
                </td>
              </tr>
            )}
            {rows.map(({ person, statuses }) => {
              const unit = data.units.find((u) => u.id === person.unitId);
              const level = data.levels.find((l) => l.id === person.levelId);
              const ac = data.aircraftTypes.find((a) => a.id === person.aircraftTypeId);
              return (
                <tr key={person.id} className="border-t hover:bg-muted/20">
                  <td className="sticky left-0 z-10 bg-card px-3 py-2 border-r min-w-[240px]">
                    <div className="font-medium">{person.fullName}</div>
                    <div className="text-xs text-muted-foreground">{person.code} · {unit?.name ?? '—'}</div>
                    <div className="text-xs text-muted-foreground">
                      {roleName(person)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {level?.name ?? '—'} · {ac?.name ?? '—'}
                    </div>
                  </td>
                  {statuses.map((s) => {
                    const color = statusColor(s.status, data.settings);
                    const badge =
                      s.status === 'none' ? 'Chưa thực hiện'
                        : (s.daysRemaining ?? 0) <= 0
                          ? `Quá ${Math.abs(s.daysRemaining ?? 0)} ngày`
                          : `Còn ${s.daysRemaining} ngày`;
                    return (
                      <td key={s.exerciseId} className="px-1.5 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => openCell(person, s)}
                          title={statusTextOf(s)}
                          className="w-full rounded-md px-1 py-1.5 text-xs leading-tight transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-offset-1 cursor-pointer"
                          style={{
                            backgroundColor: color + '14',
                            color,
                            border: `1px solid ${color}55`,
                          }}
                        >
                          <div className="font-medium">{formatVN(s.lastPassDate)}</div>
                          <div className="font-medium">HH: {formatVN(s.expiryDate)}</div>
                          <div className="mt-0.5 rounded-sm font-semibold" style={{ backgroundColor: color + '30' }}>
                            {badge}
                          </div>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {(['expired', 'warning', 'ok', 'none'] as StatusKey[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: statusColor(k, data.settings) }} />
            {STATUS_LABEL[k]}
          </span>
        ))}
      </div>

      <QuickFlightDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        person={dialogPerson}
        initialExerciseId={dialogExercise}
      />
    </div>
  );
}
