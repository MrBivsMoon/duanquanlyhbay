import type {
  AppData,
  Exercise,
  FlightLog,
  LogResult,
  Personnel,
} from './types';

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function todayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDate(s: string): number {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1).getTime();
}

/** Số ngày còn lại = ngày hết hạn - hôm nay (làm tròn theo ngày). */
export function daysLeft(expiry: string, today: string = todayStr()): number {
  return Math.round((parseDate(expiry) - parseDate(today)) / MS_PER_DAY);
}

export function addDays(dateStr: string, days: number): string {
  const t = parseDate(dateStr) + days * MS_PER_DAY;
  const d = new Date(t);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

/** Số ngày giãn cách áp dụng: ưu tiên cấu hình theo trình độ, nếu không có thì mặc định của khoa mục. */
export function effectiveDays(exercise: Exercise, levelId: string): number {
  const per = exercise.perLevel.find((p) => p.levelId === levelId);
  if (per && per.days > 0) return per.days;
  return exercise.defaultDays;
}

export type StatusKey = 'expired' | 'warning' | 'ok' | 'none';

export interface QualStatus {
  exerciseId: string;
  status: StatusKey;
  lastPassDate: string | null;
  lastLog: FlightLog | null;
  appliedDays: number | null;
  expiryDate: string | null;
  daysRemaining: number | null;
}

/** Tìm nhật ký Đạt gần nhất cho cặp (nhân sự - khoa mục). */
export function findLastPass(
  logs: FlightLog[],
  personnelId: string,
  exerciseId: string,
): FlightLog | null {
  let best: FlightLog | null = null;
  for (const log of logs) {
    if (log.personnelId !== personnelId || log.exerciseId !== exerciseId) continue;
    if (log.result !== 'pass') continue;
    if (!best || log.date > best.date) best = log;
  }
  return best;
}

/**
 * Trạng thái giãn cách cho một cặp (nhân sự - khoa mục):
 * - Đỏ: còn lại <= 0 ngày
 * - Vàng: 0 < còn lại <= ngưỡng vàng
 * - Xanh: còn lại > ngưỡng vàng
 * - Xám: chưa có nhật ký Đạt
 */
export function computeStatus(
  logs: FlightLog[],
  exercise: Exercise,
  person: Personnel,
  yellowDays: number,
  today: string = todayStr(),
): QualStatus {
  const last = findLastPass(logs, person.id, exercise.id);
  const base: QualStatus = {
    exerciseId: exercise.id,
    status: 'none',
    lastPassDate: null,
    lastLog: last,
    appliedDays: null,
    expiryDate: null,
    daysRemaining: null,
  };
  if (!last) return base;
  const applied = effectiveDays(exercise, person.levelId);
  const expiry = addDays(last.date, applied);
  const remain = daysLeft(expiry, today);
  const status: StatusKey = remain <= 0 ? 'expired' : remain <= yellowDays ? 'warning' : 'ok';
  return {
    ...base,
    status,
    lastPassDate: last.date,
    appliedDays: applied,
    expiryDate: expiry,
    daysRemaining: remain,
  };
}

/** Khoa mục áp dụng cho cá nhân: nếu có danh sách gán riêng thì dùng nó, ngược lại áp dụng tất cả khoa mục đang bật. */
export function exercisesForPerson(
  person: Personnel,
  exercises: Exercise[],
): Exercise[] {
  const active = exercises.filter((e) => e.active);
  if (!person.appliedExerciseIds || person.appliedExerciseIds.length === 0) return active;
  const ids = new Set(person.appliedExerciseIds);
  return active.filter((e) => ids.has(e.id));
}

/** Toàn bộ trạng thái của một nhân sự trên các khoa mục áp dụng của họ. */
export function computePersonnelStatuses(
  person: Personnel,
  exercises: Exercise[],
  logs: FlightLog[],
  yellowDays: number,
  today: string = todayStr(),
): QualStatus[] {
  return exercisesForPerson(person, exercises).map((e) =>
    computeStatus(logs, e, person, yellowDays, today));
}

/** Bản ghi nhật ký mới nhất (mọi kết quả) cho cặp nhân sự - khoa mục. */
export function findLatestLog(
  logs: FlightLog[],
  personnelId: string,
  exerciseId: string,
): FlightLog | null {
  let best: FlightLog | null = null;
  for (const log of logs) {
    if (log.personnelId !== personnelId || log.exerciseId !== exerciseId) continue;
    if (!best || log.date > best.date) best = log;
  }
  return best;
}

export const RESULT_LABEL: Record<LogResult, string> = {
  pass: 'Đạt',
  fail: 'Không đạt',
  recheck: 'Kiểm tra lại',
};

export const WORK_STATUS_LABEL: Record<Personnel['status'], string> = {
  active: 'Đang bay',
  paused: 'Tạm dừng bay',
  other: 'Khác',
};

export const STATUS_LABEL: Record<StatusKey, string> = {
  expired: 'Quá giãn cách / Hết hạn',
  warning: 'Sắp hết hạn',
  ok: 'Còn hạn / An toàn',
  none: 'Chưa thực hiện',
};

export function countStatuses(statuses: QualStatus[]) {
  let expired = 0;
  let warning = 0;
  let ok = 0;
  let none = 0;
  for (const s of statuses) {
    if (s.status === 'expired') expired += 1;
    else if (s.status === 'warning') warning += 1;
    else if (s.status === 'ok') ok += 1;
    else none += 1;
  }
  return { expired, warning, ok, none, total: statuses.length };
}

export function overallOf(statuses: QualStatus[]): StatusKey {
  let worst: StatusKey = 'none';
  const order: StatusKey[] = ['expired', 'warning', 'ok', 'none'];
  for (const s of statuses) {
    if (order.indexOf(s.status) < order.indexOf(worst)) worst = s.status;
  }
  return worst;
}

export function formatVN(dateStr: string | null): string {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function statusTextOf(s: QualStatus): string {
  switch (s.status) {
    case 'none':
      return STATUS_LABEL.none;
    case 'expired':
      return `${STATUS_LABEL.expired} (hết ${Math.abs(s.daysRemaining ?? 0)} ngày)`;
    case 'warning':
      return `${STATUS_LABEL.warning} (còn ${s.daysRemaining} ngày)`;
    default:
      return `${STATUS_LABEL.ok} (còn ${s.daysRemaining} ngày)`;
  }
}

export function summaryTextOf(data: AppData, person: Personnel): string {
  const list = computePersonnelStatuses(
    person,
    data.exercises,
    data.logs,
    data.settings.yellowDays,
  );
  const c = countStatuses(list);
  return `${c.expired} đỏ, ${c.warning} vàng, ${c.ok} xanh, ${c.none} chưa bay`;
}
