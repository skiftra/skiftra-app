import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity } from './components/Activity';
import { BreakPlanner } from './components/BreakPlanner';
import { LabourCost } from './components/LabourCost';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { OpenShifts } from './components/OpenShifts';
import { TeamList } from './components/TeamList';
import { TimeOff } from './components/TimeOff';
import { WeekSchedule } from './components/WeekSchedule';

type View = 'schedule' | 'team' | 'timeOff';

const views: View[] = ['schedule', 'team', 'timeOff'];

export function App() {
  const { t } = useTranslation();
  const [view, setView] = useState<View>('schedule');

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="32" height="32" />
          <div>
            <strong>Skiftra</strong>
            <span className="muted small">{t('app.venue')}</span>
          </div>
        </div>
        <nav>
          {views.map(item => (
            <button
              key={item}
              type="button"
              className={item === view ? 'nav-item active' : 'nav-item'}
              onClick={() => setView(item)}
            >
              {t(`nav.${item}`)}
            </button>
          ))}
        </nav>
        <p className="tagline muted small">{t('app.tagline')}</p>
      </aside>

      <main className="main">
        <header className="topbar">
          <h1>{t('app.greeting', { name: 'Sara' })}</h1>
          <div className="topbar-actions">
            <LanguageSwitcher />
            <span className="avatar" aria-hidden="true">
              SL
            </span>
          </div>
        </header>

        <div className="content">
          <div className="primary">
            {view === 'schedule' && <WeekSchedule />}
            {view === 'team' && <TeamList />}
            {view === 'timeOff' && <TimeOff />}
          </div>
          <div className="secondary">
            <OpenShifts />
            <BreakPlanner />
            <LabourCost />
            <Activity />
          </div>
        </div>

        <footer className="footer muted small">© 2026 Skiftra AB · Made with care in Stockholm</footer>
      </main>
    </div>
  );
}
