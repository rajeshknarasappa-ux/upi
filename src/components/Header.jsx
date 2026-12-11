import React from 'react';
import { TRANSLATIONS } from '../translations';
import { Settings } from 'lucide-react';

export default function Header({ lang, setLang, currentScreen, setCurrentScreen }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const isSettings = currentScreen === 'settings';

  return (
    <header className="app-header">
      <div
        className="brand-container"
        onClick={() => setCurrentScreen('home')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setCurrentScreen('home');
          }
        }}
        style={{ cursor: 'pointer' }}
      >
        <div className="brand-logo" title="Sahaj UPI">
          S
        </div>
        <div>
          <h1 className="brand-title">{t.appName}</h1>
          <p className="brand-tagline">{t.tagline}</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div className="lang-selector-container">
          <button
            className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => setLang('en')}
            title="English"
          >
            EN
          </button>
          <button
            className={`lang-btn ${lang === 'hi' ? 'active' : ''}`}
            onClick={() => setLang('hi')}
            title="हिन्दी"
          >
            हिन्दी
          </button>
          <button
            className={`lang-btn ${lang === 'kn' ? 'active' : ''}`}
            onClick={() => setLang('kn')}
            title="ಕನ್ನಡ"
          >
            ಕನ್ನಡ
          </button>
        </div>

        <button
          className={`header-settings-btn ${isSettings ? 'active' : ''}`}
          onClick={() => setCurrentScreen(isSettings ? 'home' : 'settings')}
          title={t.profileSettings}
          aria-label={t.profileSettings}
        >
          <Settings size={19} />
        </button>
      </div>
    </header>
  );
}
