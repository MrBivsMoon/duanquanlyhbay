import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { newId, updateData, useAppData } from '@/lib/store';
import { formatVN, RESULT_LABEL } from '@/lib/qualification';
import { toast } from 'sonner';
import type { FlightLog, LogResult } from '@/lib/types';

const emptyLog = (): FlightLog => ({
  id: '', personnelId: '', exerciseId: '', date: new Date().toISOString().slice(0, 10),
  result: 'pass', aircraftTypeId: '', note: '',
});

const todayInput = () => new Date().toISOString().slice(0, 10);

export function LogsPage() {
  const data = useAppData();
  const [batchOpen, setBatchOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<FlightLog | null>(null);
  const [q, setQ] = useState('');
  const [resultFilter, setResultFilter] = useState<'all' | LogResult>('all');
  const [exFilter, setExFilter] = useState('all');

  const sorted = useMemo(
    () => [...data.logs].sort((a, b) => b.date.localeCompare(a.date)),
    [data.logs],
  );

  const filtered = sorted.filter((l) => {
    if (resultFilter !== 'all' && l.result !== resultFilter) return false;
    if (exFilter !== 'all' && l.exerciseId !== exFilter) return false;
    if (q) {
      const p = data.personnel.find((x) => x.id === l.personnelId);
      const e = data.exercises.find((x) => x.id === l.exerciseId);
      const hay = `${p?.fullName ?? ''} ${p?.code ?? ''} ${e?.code ?? ''} ${e?.name ?? ''} ${l.note}`.toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  const remove = (id: string) => {
    if (!confirm('Xóa bản ghi nhật ký này? Ngày hết hạn trên toàn hệ thống sẽ được tính lại ngay.')) return;
    updateData((d) => ({ ...d, logs: d.logs.filter((l) => l.id !== id) }));
    toast.success('Đã xóa bản ghi. Giãn cách đã được tính lại.');
  };

  const personName = (id: string) => {
    const p = data.personnel.find((x) => x.id === id);
    return p ? `${p.fullName} (${p.code})` : '—';
  };
  const exName = (id: string) => {
    const e = data.exercises.find((x) => x.id === id);
    return e ? `${e.code} - ${e.name}` : '—';
  };
  const acName = (id: string) => data.aircraftTypes.find((a) => a.id === id)?.name ?? '—';

  const resultBadge = (r: LogResult) => {
    const cls = r === 'pass'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : r === 'fail'
        ? 'bg-red-50 text-red-700 border-red-200'
        : 'bg-amber-50 text-amber-700 border-amber-200';
    return <span className={`inline-block rounded border px-2 py-0.5 text-xs ${cls}`}>{RESULT_LABEL[r]}</span>;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Nhật ký bay</h1>
          <p className="text-sm text-muted-foreground">
            {data.logs.length} bản ghi · Chỉ bản ghi "Đạt" được tính giãn cách · Sửa/xóa sẽ tự tính lại toàn hệ thống
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setBatchOpen(true)}>
            <Users className="h-4 w-4 mr-1" /> Nhập nhanh theo ban bay
          </Button>
          <Button variant="outline" onClick={() => { setEditing(emptyLog()); setEditOpen(true); }}>
            <Plus className="h-4 w-4 mr-1" /> Ghi đơn lẻ
          </Button>
        </div>
      </div>

      {/* Bộ lọc lịch sử */}
      <div className="grid gap-2 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Tìm nhân sự, khoa mục, ghi chú..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-8" />
        </div>
        <Select value={exFilter} onValueChange={setExFilter}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả khoa mục</SelectItem>
            {data.exercises.map((e) => <SelectItem key={e.id} value={e.id}>{e.code} - {e.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={resultFilter} onValueChange={(v) => setResultFilter(v as 'all' | LogResult)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Mọi kết quả</SelectItem>
            <SelectItem value="pass">Đạt</SelectItem>
            <SelectItem value="fail">Không đạt</SelectItem>
            <SelectItem value="recheck">Kiểm tra lại</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ngày</TableHead>
              <TableHead>Nhân sự</TableHead>
              <TableHead>Khoa mục</TableHead>
              <TableHead>Máy bay</TableHead>
              <TableHead>Kết quả</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead className="w-24 text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">Không có bản ghi phù hợp</TableCell></TableRow>
            )}
            {filtered.map((l) => (
              <TableRow key={l.id}>
                <TableCell>{formatVN(l.date)}</TableCell>
                <TableCell className="font-medium">{personName(l.personnelId)}</TableCell>
                <TableCell>{exName(l.exerciseId)}</TableCell>
                <TableCell>{acName(l.aircraftTypeId)}</TableCell>
                <TableCell>{resultBadge(l.result)}</TableCell>
                <TableCell className="max-w-[240px] truncate text-muted-foreground">{l.note || '—'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => { setEditing({ ...l }); setEditOpen(true); }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(l.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Nhập nhanh theo ban bay */}
      <BatchEntryDialog open={batchOpen} onOpenChange={setBatchOpen} />

      {/* Sửa đơn lẻ */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Sửa bản ghi nhật ký</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Nhân sự *</Label>
                <Select value={editing.personnelId} onValueChange={(v) => setEditing({ ...editing, personnelId: v })}>
                  <SelectTrigger><SelectValue placeholder="Chọn nhân sự" /></SelectTrigger>
                  <SelectContent>
                    {data.personnel.map((p) => <SelectItem key={p.id} value={p.id}>{p.fullName} ({p.code})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Khoa mục *</Label>
                <Select value={editing.exerciseId} onValueChange={(v) => setEditing({ ...editing, exerciseId: v })}>
                  <SelectTrigger><SelectValue placeholder="Chọn khoa mục" /></SelectTrigger>
                  <SelectContent>
                    {data.exercises.map((e) => <SelectItem key={e.id} value={e.id}>{e.code} - {e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Ngày thực hiện *</Label>
                <Input type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Kết quả</Label>
                <Select value={editing.result} onValueChange={(v) => setEditing({ ...editing, result: v as LogResult })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pass">Đạt</SelectItem>
                    <SelectItem value="fail">Không đạt</SelectItem>
                    <SelectItem value="recheck">Kiểm tra lại</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Loại máy bay</Label>
                <Select value={editing.aircraftTypeId} onValueChange={(v) => setEditing({ ...editing, aircraftTypeId: v })}>
                  <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                  <SelectContent>
                    {data.aircraftTypes.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Ghi chú</Label>
                <Input value={editing.note} onChange={(e) => setEditing({ ...editing, note: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Hủy</Button>
            <Button
              onClick={() => {
                if (!editing || !editing.personnelId || !editing.exerciseId || !editing.date) return;
                updateData((d) => ({ ...d, logs: d.logs.map((l) => (l.id === editing.id ? editing : l)) }));
                setEditOpen(false);
                toast.success('Đã cập nhật bản ghi. Giãn cách đã được tính lại.');
              }}
              disabled={!editing?.personnelId || !editing?.exerciseId}
            >
              Lưu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Nhập nhanh cả ban bay: 1 ngày + 1 khoa mục + máy bay, tích nhiều nhân sự, lưu 1 lần. */
function BatchEntryDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const data = useAppData();
  const [date, setDate] = useState(todayInput());
  const [exerciseId, setExerciseId] = useState('');
  const [aircraftTypeId, setAircraftTypeId] = useState('');
  const [result, setResult] = useState<LogResult>('pass');
  const [note, setNote] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [q, setQ] = useState('');

  const activeExercises = data.exercises.filter((e) => e.active);
  const candidates = data.personnel.filter((p) => {
    if (q) {
      const hay = `${p.code} ${p.fullName}`.toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };
  const selectAll = () => setSelected(new Set(candidates.map((p) => p.id)));
  const clearAll = () => setSelected(new Set());

  const save = () => {
    if (!date || !exerciseId || selected.size === 0) return;
    const ex = data.exercises.find((e) => e.id === exerciseId);
    const logs: FlightLog[] = Array.from(selected).map((pid) => {
      const p = data.personnel.find((x) => x.id === pid);
      return {
        id: newId(), personnelId: pid, exerciseId, date, result,
        aircraftTypeId: aircraftTypeId || p?.aircraftTypeId || '', note,
      };
    });
    updateData((d) => ({ ...d, logs: [...d.logs, ...logs] }));
    const days = ex ? ex.defaultDays : 0;
    toast.success(
      result === 'pass'
        ? `Đã ghi ${logs.length} bản ghi "Đạt" cho ${logs.length} nhân sự — hết hạn mới: ${formatVN(date)} + ${days} ngày giãn cách (tính theo trình độ từng người)`
        : `Đã ghi ${logs.length} bản ghi "${RESULT_LABEL[result]}" (không tính giãn cách)`,
    );
    setSelected(new Set());
    setNote('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nhập nhanh theo ban bay / tổ bay</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Ngày bay *</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Khoa mục bay *</Label>
            <Select value={exerciseId} onValueChange={setExerciseId}>
              <SelectTrigger><SelectValue placeholder="Chọn khoa mục" /></SelectTrigger>
              <SelectContent>
                {activeExercises.map((e) => <SelectItem key={e.id} value={e.id}>{e.code} - {e.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Loại máy bay (bỏ trống = theo hồ sơ từng người)</Label>
            <Select value={aircraftTypeId} onValueChange={setAircraftTypeId}>
              <SelectTrigger><SelectValue placeholder="Theo hồ sơ" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">Theo hồ sơ từng người</SelectItem>
                {data.aircraftTypes.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Kết quả (áp dụng cho cả ban)</Label>
            <Select value={result} onValueChange={(v) => setResult(v as LogResult)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pass">Đạt</SelectItem>
                <SelectItem value="fail">Không đạt</SelectItem>
                <SelectItem value="recheck">Kiểm tra lại</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Ghi chú chung</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: Chuyến số 2, cú giờ A..." />
          </div>
        </div>

        <div className="border rounded-md">
          <div className="flex items-center gap-2 p-2 border-b">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Lọc nhân sự..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-8 h-8" />
            </div>
            <Button size="sm" variant="outline" onClick={selectAll}>Chọn tất cả</Button>
            <Button size="sm" variant="outline" onClick={clearAll}>Bỏ chọn</Button>
          </div>
          <div className="max-h-64 overflow-y-auto p-2 space-y-1">
            {candidates.map((p) => {
              const unit = data.units.find((u) => u.id === p.unitId)?.name ?? '';
              const lv = data.levels.find((l) => l.id === p.levelId)?.name ?? '';
              return (
                <label
                  key={p.id}
                  className="flex items-center gap-2.5 rounded px-2 py-1.5 hover:bg-accent cursor-pointer text-sm"
                >
                  <Checkbox checked={selected.has(p.id)} onCheckedChange={() => toggle(p.id)} />
                  <span className="font-medium">{p.fullName}</span>
                  <span className="text-muted-foreground text-xs">{p.code} · {unit} · {lv}</span>
                </label>
              );
            })}
            {candidates.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">Không có nhân sự phù hợp</p>
            )}
          </div>
        </div>

        <DialogFooter className="items-center">
          <span className="text-sm text-muted-foreground mr-auto">
            Đã chọn <b>{selected.size}</b> nhân sự — mỗi người tạo 1 bản ghi nhật ký
          </span>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Hủy</Button>
          <Button onClick={save} disabled={!date || !exerciseId || selected.size === 0}>
            Lưu cho {selected.size || 0} nhân sự
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
