import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { newId, updateData, useAppData } from '@/lib/store';
import { addDays, computeStatus, effectiveDays, formatVN, RESULT_LABEL } from '@/lib/qualification';
import { toast } from 'sonner';
import type { FlightLog, LogResult, Personnel } from '@/lib/types';

interface QuickFlightDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  person: Personnel | null;
  /** Khoa mục được chọn sẵn (nếu mở từ 1 ô cụ thể trên ma trận) */
  initialExerciseId?: string;
  /** Cho phép đổi khoa mục trong hộp thoại (mở từ nút chung, không gắn ô) */
  allowExerciseChange?: boolean;
}

const todayInput = () => new Date().toISOString().slice(0, 10);

export function QuickFlightDialog({
  open, onOpenChange, person, initialExerciseId, allowExerciseChange = false,
}: QuickFlightDialogProps) {
  const data = useAppData();
  const [exerciseId, setExerciseId] = useState<string>(initialExerciseId ?? '');
  const [date, setDate] = useState<string>(todayInput());
  const [result, setResult] = useState<LogResult>('pass');
  const [note, setNote] = useState('');

  const activeExercises = useMemo(() => data.exercises.filter((e) => e.active), [data.exercises]);
  const exercise = activeExercises.find((e) => e.id === exerciseId) ?? null;

  const history = useMemo(() => {
    if (!person || !exerciseId) return [];
    return data.logs
      .filter((l) => l.personnelId === person.id && l.exerciseId === exerciseId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.logs, person, exerciseId]);

  const current = person && exercise
    ? computeStatus(data.logs, exercise, person, data.settings.yellowDays)
    : null;

  const addLog = () => {
    if (!person || !exerciseId || !date) return;
    const log: FlightLog = {
      id: newId(), personnelId: person.id, exerciseId, date,
      result, aircraftTypeId: person.aircraftTypeId, note,
    };
    updateData((d) => ({ ...d, logs: [...d.logs, log] }));
    if (result === 'pass') {
      const days = effectiveDays(exercise!, person.levelId);
      toast.success(`Đã ghi ngày bay ${formatVN(date)} — mới hết hạn ${formatVN(addDays(date, days))}`);
    } else {
      toast.warning(`Đã ghi kết quả "${RESULT_LABEL[result]}" — không tính giãn cách (chỉ bản ghi "Đạt" mới tính)`);
    }
    setNote('');
  };
  const removeLog = (id: string) => {
    if (!confirm('Xóa bản ghi nhật ký này?')) return;
    updateData((d) => ({ ...d, logs: d.logs.filter((l) => l.id !== id) }));
  };

  if (!person) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Cập nhật ngày bay — {person.fullName} ({person.code})</DialogTitle>
        </DialogHeader>

        {current && (
          <div className="rounded-md border p-3 text-sm bg-muted/40">
            {current.status === 'none' ? (
              <span>Chưa có bản ghi Đạt cho khoa mục này.</span>
            ) : (
              <span>
                Bay gần nhất: <b>{formatVN(current.lastPassDate)}</b> · Hết hạn:{' '}
                <b>{formatVN(current.expiryDate)}</b> ·{' '}
                {(current.daysRemaining ?? 0) <= 0
                  ? <span className="text-red-600 font-semibold">Quá {Math.abs(current.daysRemaining ?? 0)} ngày</span>
                  : <span className="text-emerald-600 font-semibold">Còn {current.daysRemaining} ngày</span>}
              </span>
            )}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {allowExerciseChange ? (
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Khoa mục bay *</Label>
              <Select value={exerciseId} onValueChange={setExerciseId}>
                <SelectTrigger><SelectValue placeholder="Chọn khoa mục" /></SelectTrigger>
                <SelectContent>
                  {activeExercises.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.code} - {e.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="sm:col-span-2 text-sm font-medium">{exercise ? `${exercise.code} - ${exercise.name}` : ''}</div>
          )}
          <div className="space-y-1.5">
            <Label>Ngày bay *</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Kết quả</Label>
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
            <Label>Ghi chú</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tùy chọn" />
          </div>
        </div>

        <DialogFooter className="sm:justify-between items-center gap-2">
          <Button
            onClick={addLog}
            disabled={!exerciseId || !date}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-1" /> Ghi ngày bay mới
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">Đóng</Button>
        </DialogFooter>

        {history.length > 0 && (
          <div className="border-t pt-3">
            <div className="text-sm font-semibold mb-2">Lịch sử bay khoa mục này</div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {history.map((l) => (
                <div key={l.id} className="flex items-center gap-2 text-sm rounded border px-2.5 py-1.5">
                  <span className="font-medium w-24 shrink-0">{formatVN(l.date)}</span>
                  <span
                    className={
                      l.result === 'pass'
                        ? 'text-emerald-700'
                        : l.result === 'fail'
                          ? 'text-red-700'
                          : 'text-amber-700'
                    }
                  >
                    {RESULT_LABEL[l.result]}
                  </span>
                  {l.note && <span className="text-muted-foreground truncate flex-1">{l.note}</span>}
                  <Button variant="ghost" size="icon" className="h-7 w-7 ml-auto" onClick={() => removeLog(l.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
