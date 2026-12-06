export type FieldKind = 'text' | 'number' | 'date' | 'select';

export interface CustomFieldDef {
  id: string;
  name: string;
  kind: FieldKind;
  options: string[];
}

export interface SystemSettings {
  yellowDays: number;
  redColor: string;
  yellowColor: string;
  greenColor: string;
  grayColor: string;
  showAlertBanner: boolean;
  alertSound: boolean;
}

export interface DictItem {
  id: string;
  name: string;
  note?: string;
  active: boolean;
}

export interface AircraftType {
  id: string;
  name: string;
  active: boolean;
}

export interface ProficiencyLevel {
  id: string;
  name: string;
  rank: number;
  active: boolean;
}

export interface RoleItem {
  id: string;
  name: string;
  active: boolean;
}

export interface UnitItem {
  id: string;
  name: string;
  active: boolean;
}

export interface ExercisePerLevel {
  levelId: string;
  days: number;
}

export interface Exercise {
  id: string;
  code: string;
  name: string;
  group: string;
  defaultDays: number;
  perLevel: ExercisePerLevel[];
  active: boolean;
}

export type WorkStatus = 'active' | 'paused' | 'other';

export interface Personnel {
  id: string;
  code: string;
  fullName: string;
  birthYear: number;
  rank: string;
  unitId: string;
  roleIds: string[];
  aircraftTypeId: string;
  levelId: string;
  status: WorkStatus;
  statusNote: string;
  custom: Record<string, string>;
  /** Danh sách khoa mục áp dụng cho cá nhân; rỗng = áp dụng tất cả khoa mục đang kích hoạt */
  appliedExerciseIds: string[];
}

export type LogResult = 'pass' | 'fail' | 'recheck';

export interface FlightLog {
  id: string;
  personnelId: string;
  exerciseId: string;
  date: string;
  result: LogResult;
  aircraftTypeId: string;
  note: string;
}

export interface SystemSettings {
  yellowDays: number;
  redColor: string;
  yellowColor: string;
  greenColor: string;
  grayColor: string;
  showAlertBanner: boolean;
  alertSound: boolean;
}

export interface AppData {
  version: number;
  units: UnitItem[];
  roles: RoleItem[];
  aircraftTypes: AircraftType[];
  levels: ProficiencyLevel[];
  customFields: CustomFieldDef[];
  exercises: Exercise[];
  personnel: Personnel[];
  logs: FlightLog[];
  settings: SystemSettings;
}
