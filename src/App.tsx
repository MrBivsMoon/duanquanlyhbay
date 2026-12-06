import { useState, useEffect, useRef } from 'react';
import { AppShell, type NavId } from '@/components/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { MatrixPage } from '@/pages/MatrixPage';
import { PersonnelPage } from '@/pages/PersonnelPage';
import { PersonnelDetailPage } from '@/pages/PersonnelDetailPage';
import { LogsPage } from '@/pages/LogsPage';
import { ExercisesPage } from '@/pages/ExercisesPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ExcelPage } from '@/pages/ExcelPage';
import { useAppData } from '@/lib/store';
import { computePersonnelStatuses, todayStr } from '@/lib/qualification';

/** Chuông ngắn khi mở phần mềm và có cảnh báo đỏ (nếu được bật trong Cài đặt). */
function useAlertSound() {
  const data = useAppData();
  const played = useRef(false);
  const today = todayStr();

  const hasExpired = data.personnel.some((p) =>
    computePersonnelStatuses(p, data.exercises, data.logs, data.settings.yellowDays, today)
      .some((s) => s.status === 'expired'));

  useEffect(() => {
    if (!data.settings.alertSound || played.current || !hasExpired) return;
    played.current = true;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // âm thanh không khả dụng thì bỏ qua
    }
  }, [data.settings.alertSound, hasExpired]);
}

function App() {
  useAlertSound();
  const [page, setPage] = useState<NavId>('dashboard');
  const [detailId, setDetailId] = useState<string | null>(null);

  return (
    <AppShell active={page} onNavigate={(id) => { setPage(id); setDetailId(null); }}>
      {page === 'dashboard' && <DashboardPage />}
      {page === 'matrix' && <MatrixPage />}
      {page === 'personnel' && (
        detailId
          ? <PersonnelDetailPage personId={detailId} onBack={() => setDetailId(null)} />
          : <PersonnelPage onOpenDetail={setDetailId} />
      )}
      {page === 'logs' && <LogsPage />}
      {page === 'exercises' && <ExercisesPage />}
      {page === 'settings' && <SettingsPage />}
      {page === 'excel' && <ExcelPage />}
    </AppShell>
  );
}

export default App;
