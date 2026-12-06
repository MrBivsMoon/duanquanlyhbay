import { addDays, todayStr } from './qualification';
import type { AppData } from './types';

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function shift(n: number): string {
  return addDays(todayStr(), n);
}

/** Dữ liệu khởi tạo: đủ trạng thái Xanh / Vàng / Đỏ / Chưa thực hiện. */
export function defaultData(): AppData {
  return {
    version: 1,
    units: [
      { id: 'u1', name: 'Phi đội 1', active: true },
      { id: 'u2', name: 'Phi đội 2', active: true },
      { id: 'u3', name: 'Phi đội 3', active: true },
      { id: 'u4', name: 'Ban Giáo viên', active: true },
    ],
    roles: [
      { id: 'r1', name: 'Phi công lái chính', active: true },
      { id: 'r2', name: 'Phi công lái phụ', active: true },
      { id: 'r3', name: 'Giáo viên bay', active: true },
      { id: 'r4', name: 'Dẫn đường', active: true },
      { id: 'r5', name: 'Cơ giới trên không', active: true },
      { id: 'r6', name: 'Chỉ huy bay', active: true },
    ],
    aircraftTypes: [
      { id: 'a1', name: 'Yak-52', active: true },
      { id: 'a2', name: 'Yak-130', active: true },
      { id: 'a3', name: 'L-39', active: true },
      { id: 'a4', name: 'Su-30MK2', active: true },
    ],
    levels: [
      { id: 'l1', name: 'Cấp 1', rank: 1, active: true },
      { id: 'l2', name: 'Cấp 2', rank: 2, active: true },
      { id: 'l3', name: 'Cấp 3', rank: 3, active: true },
    ],
    customFields: [
      { id: 'cf1', name: 'Số bằng phi công', kind: 'text', options: [] },
      { id: 'cf2', name: 'Tổng giờ bay an toàn', kind: 'number', options: [] },
      { id: 'cf3', name: 'Ngày khám sức khỏe định kỳ', kind: 'date', options: [] },
      { id: 'cf4', name: 'Trình độ ngoại ngữ', kind: 'select', options: ['Cơ bản', 'Trung cấp', 'Cao cấp'] },
    ],
    exercises: [
      {
        id: 'e1', code: 'KM-01', name: 'Bay đơn độc ban ngày',
        group: 'Bay ngày', defaultDays: 30, perLevel: [{ levelId: 'l1', days: 45 }], active: true,
      },
      {
        id: 'e2', code: 'KM-02', name: 'Bay hình thức đơn',
        group: 'Bay ngày', defaultDays: 30, perLevel: [], active: true,
      },
      {
        id: 'e3', code: 'KM-03', name: 'Bay đêm đơn giản',
        group: 'Bay đêm', defaultDays: 45, perLevel: [{ levelId: 'l3', days: 60 }], active: true,
      },
      {
        id: 'e4', code: 'KM-04', name: 'Bay đêm cơ bản',
        group: 'Bay đêm', defaultDays: 45, perLevel: [], active: true,
      },
      {
        id: 'e5', code: 'CH-01', name: 'Chỉ huy bay ngày (đơn)',
        group: 'Chỉ huy bay', defaultDays: 90, perLevel: [], active: true,
      },
      {
        id: 'e6', code: 'CH-02', name: 'Chỉ huy bay đêm',
        group: 'Chỉ huy bay', defaultDays: 90, perLevel: [{ levelId: 'l1', days: 120 }], active: true,
      },
      {
        id: 'e7', code: 'KM-05', name: 'Khoa mục đặc biệt (bắn thực tế)',
        group: 'Khoa mục đặc biệt', defaultDays: 60, perLevel: [], active: true,
      },
      {
        id: 'e8', code: 'KM-06', name: 'Bay hợp đội / nhóm (khoảng cách)',
        group: 'Bay ngày', defaultDays: 60, perLevel: [], active: true,
      },
    ],
    personnel: [
      { id: 'p1', code: 'PC-001', fullName: 'Nguyễn Văn An', birthYear: 1985, rank: 'Thượng tá', unitId: 'u4', roleIds: ['r1', 'r3', 'r6'], aircraftTypeId: 'a4', levelId: 'l1', status: 'active', statusNote: '', appliedExerciseIds: [], custom: { cf1: 'BPK-2045', cf2: '1850', cf3: shift(30), cf4: 'Cao cấp' } },
      { id: 'p2', code: 'PC-002', fullName: 'Trần Văn Bình', birthYear: 1990, rank: 'Đại úy', unitId: 'u1', roleIds: ['r1'], aircraftTypeId: 'a4', levelId: 'l1', status: 'active', statusNote: '', appliedExerciseIds: [], custom: { cf1: 'BPK-2101', cf2: '720', cf3: shift(-5), cf4: 'Trung cấp' } },
      { id: 'p3', code: 'PC-003', fullName: 'Lê Văn Cường', birthYear: 1992, rank: 'Thượng úy', unitId: 'u1', roleIds: ['r2'], aircraftTypeId: 'a2', levelId: 'l2', status: 'active', statusNote: '', appliedExerciseIds: [], custom: { cf1: 'BPK-2115', cf2: '480', cf3: shift(90), cf4: 'Trung cấp' } },
      { id: 'p4', code: 'PC-004', fullName: 'Phạm Minh Dũng', birthYear: 1994, rank: 'Thượng úy', unitId: 'u2', roleIds: ['r2', 'r4'], aircraftTypeId: 'a3', levelId: 'l2', status: 'active', statusNote: '', appliedExerciseIds: [], custom: { cf1: 'BPK-2180', cf2: '350', cf3: shift(120), cf4: 'Cơ bản' } },
      { id: 'p5', code: 'PC-005', fullName: 'Hoàng Văn Em', birthYear: 1996, rank: 'Trung úy', unitId: 'u2', roleIds: ['r2'], aircraftTypeId: 'a1', levelId: 'l3', status: 'active', statusNote: '', appliedExerciseIds: [], custom: { cf1: 'BPK-2222', cf2: '150', cf3: shift(60), cf4: 'Cơ bản' } },
      { id: 'p6', code: 'PC-006', fullName: 'Vũ Thị Hoa', birthYear: 1993, rank: 'Thượng úy', unitId: 'u3', roleIds: ['r4'], aircraftTypeId: 'a4', levelId: 'l2', status: 'active', statusNote: '', appliedExerciseIds: [], custom: { cf1: 'BPK-2300', cf2: '410', cf3: shift(75), cf4: 'Cao cấp' } },
      { id: 'p7', code: 'PC-007', fullName: 'Đặng Văn Giang', birthYear: 1988, rank: 'Thiếu tá', unitId: 'u4', roleIds: ['r3', 'r6'], aircraftTypeId: 'a2', levelId: 'l1', status: 'active', statusNote: '', appliedExerciseIds: [], custom: { cf1: 'BPK-1980', cf2: '1200', cf3: shift(15), cf4: 'Trung cấp' } },
      { id: 'p8', code: 'PC-008', fullName: 'Bùi Văn Hải', birthYear: 1995, rank: 'Trung úy', unitId: 'u3', roleIds: ['r2'], aircraftTypeId: 'a1', levelId: 'l3', status: 'paused', statusNote: 'Điều trị sức khỏe, tạm ngưng bay 2 tháng', appliedExerciseIds: ['e1', 'e2', 'e3'], custom: { cf1: 'BPK-2350', cf2: '95', cf3: shift(-20), cf4: 'Cơ bản' } },
      { id: 'p9', code: 'PC-009', fullName: 'Ngô Văn Khoa', birthYear: 1991, rank: 'Đại úy', unitId: 'u1', roleIds: ['r5'], aircraftTypeId: 'a3', levelId: 'l2', status: 'active', statusNote: '', appliedExerciseIds: ['e1', 'e3', 'e4', 'e7'], custom: { cf1: 'BPK-2400', cf2: '560', cf3: shift(45), cf4: 'Trung cấp' } },
      { id: 'p10', code: 'PC-010', fullName: 'Dương Văn Lâm', birthYear: 1997, rank: 'Trung úy', unitId: 'u3', roleIds: ['r2'], aircraftTypeId: 'a1', levelId: 'l3', status: 'other', statusNote: 'Học chuyển loại máy bay', appliedExerciseIds: [], custom: { cf1: 'BPK-2410', cf2: '80', cf3: shift(100), cf4: 'Cơ bản' } },
    ],
    logs: [
      // Nguyễn Văn An (p1)
      { id: 'g1', personnelId: 'p1', exerciseId: 'e1', date: shift(-5), result: 'pass', aircraftTypeId: 'a4', note: '' },
      { id: 'g2', personnelId: 'p1', exerciseId: 'e3', date: shift(-40), result: 'pass', aircraftTypeId: 'a4', note: '' },
      { id: 'g3', personnelId: 'p1', exerciseId: 'e5', date: shift(-20), result: 'pass', aircraftTypeId: 'a4', note: 'Chỉ huy tắc hỏa' },
      { id: 'g4', personnelId: 'p1', exerciseId: 'e7', date: shift(-80), result: 'pass', aircraftTypeId: 'a4', note: '' },
      // Trần Văn Bình (p2): nhiều khoa mục gần hạn
      { id: 'g5', personnelId: 'p2', exerciseId: 'e1', date: shift(-28), result: 'pass', aircraftTypeId: 'a4', note: '' },
      { id: 'g6', personnelId: 'p2', exerciseId: 'e3', date: shift(-35), result: 'pass', aircraftTypeId: 'a4', note: '' },
      { id: 'g7', personnelId: 'p2', exerciseId: 'e5', date: shift(-70), result: 'pass', aircraftTypeId: 'a4', note: '' },
      // Lê Văn Cường (p3)
      { id: 'g8', personnelId: 'p3', exerciseId: 'e1', date: shift(-55), result: 'pass', aircraftTypeId: 'a2', note: 'Giãn cách theo trình độ' },
      { id: 'g9', personnelId: 'p3', exerciseId: 'e3', date: shift(-10), result: 'pass', aircraftTypeId: 'a2', note: '' },
      // Phạm Minh Dũng (p4): nhiều mục quá hạn
      { id: 'g10', personnelId: 'p4', exerciseId: 'e1', date: shift(-70), result: 'pass', aircraftTypeId: 'a3', note: '' },
      { id: 'g11', personnelId: 'p4', exerciseId: 'e4', date: shift(-3), result: 'fail', aircraftTypeId: 'a3', note: 'Không đạt, hẹn bay lại' },
      // Hoàng Văn Em (p5)
      { id: 'g12', personnelId: 'p5', exerciseId: 'e1', date: shift(-3), result: 'pass', aircraftTypeId: 'a1', note: '' },
      { id: 'g13', personnelId: 'p5', exerciseId: 'e3', date: shift(-50), result: 'pass', aircraftTypeId: 'a1', note: '' },
      // Vũ Thị Hoa (p6)
      { id: 'g14', personnelId: 'p6', exerciseId: 'e2', date: shift(-12), result: 'pass', aircraftTypeId: 'a4', note: '' },
      { id: 'g15', personnelId: 'p6', exerciseId: 'e5', date: shift(-85), result: 'pass', aircraftTypeId: 'a4', note: '' },
      // Đặng Văn Giang (p7)
      { id: 'g16', personnelId: 'p7', exerciseId: 'e5', date: shift(-8), result: 'pass', aircraftTypeId: 'a2', note: '' },
      { id: 'g17', personnelId: 'p7', exerciseId: 'e6', date: shift(-100), result: 'pass', aircraftTypeId: 'a2', note: '' },
      // Ngô Văn Khoa (p9)
      { id: 'g18', personnelId: 'p9', exerciseId: 'e1', date: shift(-15), result: 'pass', aircraftTypeId: 'a3', note: '' },
      { id: 'g19', personnelId: 'p9', exerciseId: 'e4', date: shift(-60), result: 'pass', aircraftTypeId: 'a3', note: '' },
      { id: 'g20', personnelId: 'p9', exerciseId: 'e7', date: shift(-70), result: 'pass', aircraftTypeId: 'a3', note: '' },
    ],
    settings: {
      yellowDays: 10,
      redColor: '#dc2626',
      yellowColor: '#d97706',
      greenColor: '#16a34a',
      grayColor: '#6b7280',
      showAlertBanner: true,
      alertSound: false,
    },
  };
}
