import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity } from './components/Activity';
import { LabourCost } from './components/LabourCost';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { OpenShifts } from './components/OpenShifts';
import { TeamList } from './components/TeamList';
import { TimeOff } from './components/TimeOff';
import { WeekSchedule } from './components/WeekSchedule';
import { isTranslateModeEnabled } from './translate-mode/config';

// Translation picking is opt-in: the module, the frozen picker package and
// its styles are a separate chunk that is requested only for
// `?coroid-translate=1`. The import below is lazy, so declaring it costs an
// ordinary visitor no JavaScript.
const TranslateMode = lazy(() => import('./translate-mode/TranslateMode'));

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
        {/* Explicit catalogue key: the picker package gives `data-i18n-key`
            priority over text matching and makes marked text reachable with
            the keyboard. Strings without it are resolved by their text. */}
        <p
          className="tagline muted small"
          data-i18n-key="app.tagline"
          data-i18n-catalog="ui"
          data-i18n-namespace="translation"
        >
          {t('app.tagline')}
        </p>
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
            <LabourCost />
            <Activity />
          </div>
        </div>

        <footer className="footer muted small">© 2026 Skiftra AB · Made with care in Stockholm</footer>
      </main>

      {isTranslateModeEnabled() && (
        <Suspense fallback={null}>
          <TranslateMode />
        </Suspense>
      )}
    </div>
  );
}
