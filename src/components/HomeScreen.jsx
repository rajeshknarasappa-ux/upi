import React from 'react';
import { TRANSLATIONS } from '../translations';
import { Send, QrCode, Users, History, ZoomIn, ShieldCheck, ArrowRight, Wallet } from 'lucide-react';

export default function HomeScreen({
  setCurrentScreen,
  lang,
  bigMode,
  setBigMode,
  startSendFlow,
  demoBalance
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const handleSendMoneyClick = () => {
    startSendFlow({ contact: null, amount: '', note: '', openScanner: false });
  };

  const handleKeyActivate = (fn) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };

  return (
    <div className="main-content">
      {/* Safety Banner & Demo Balance */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '12px'
        }}
      >
        <div className="badge-safe" style={{ marginBottom: 0 }}>
          <ShieldCheck size={16} />
          <span>{t.safeGuarantee}</span>
        </div>

        <button
          type="button"
          className="badge-balance"
          onClick={() => setCurrentScreen('settings')}
          title={t.demoWalletTitle}
        >
          <Wallet size={14} />
          <span>
            {t.demoBalanceLabel}: ₹{Number(demoBalance || 0).toLocaleString('en-IN')}
          </span>
        </button>
      </div>

      {/* Primary Action Button: SEND MONEY */}
      <div
        className="primary-action-card"
        onClick={handleSendMoneyClick}
        onKeyDown={handleKeyActivate(handleSendMoneyClick)}
        role="button"
        tabIndex={0}
      >
        <div className="action-icon-wrapper">
          <Send size={32} />
        </div>
        <div className="action-text-container">
          <div className="action-title">💸 {t.sendMoney}</div>
          <div className="action-subtitle">{t.sendMoneySub}</div>
        </div>
        <ArrowRight size={24} style={{ opacity: 0.8 }} />
      </div>

      {/* Secondary Action Button: RECEIVE MONEY */}
      <div
        className="secondary-action-card"
        onClick={() => setCurrentScreen('receive')}
        onKeyDown={handleKeyActivate(() => setCurrentScreen('receive'))}
        role="button"
        tabIndex={0}
      >
        <div className="action-icon-wrapper">
          <QrCode size={32} />
        </div>
        <div className="action-text-container">
          <div className="action-title">📥 {t.receiveMoney}</div>
          <div className="action-subtitle">{t.receiveMoneySub}</div>
        </div>
        <ArrowRight size={24} style={{ opacity: 0.6 }} />
      </div>

      {/* Two Smaller Grid Cards: MY PEOPLE & HISTORY */}
      <div className="sub-cards-grid">
        <div
          className="sub-card people"
          onClick={() => setCurrentScreen('people')}
          onKeyDown={handleKeyActivate(() => setCurrentScreen('people'))}
          role="button"
          tabIndex={0}
        >
          <div className="sub-card-icon">
            <Users size={24} />
          </div>
          <div>
            <div className="sub-card-title">👥 {t.myPeople}</div>
            <div className="sub-card-sub">{t.myPeopleSub}</div>
          </div>
        </div>

        <div
          className="sub-card history"
          onClick={() => setCurrentScreen('history')}
          onKeyDown={handleKeyActivate(() => setCurrentScreen('history'))}
          role="button"
          tabIndex={0}
        >
          <div className="sub-card-icon">
            <History size={24} />
          </div>
          <div>
            <div className="sub-card-title">📜 {t.history}</div>
            <div className="sub-card-sub">{t.historySub}</div>
          </div>
        </div>
      </div>

      {/* Big Mode Toggle Card */}
      <div
        className={`big-mode-card ${bigMode ? 'active' : ''}`}
        onClick={() => setBigMode(!bigMode)}
        onKeyDown={handleKeyActivate(() => setBigMode(!bigMode))}
        role="button"
        tabIndex={0}
      >
        <div className="big-mode-left">
          <div className="big-mode-icon">
            <ZoomIn size={24} />
          </div>
          <div>
            <div className="big-mode-title">🔍 {bigMode ? t.bigModeActive : t.bigMode}</div>
            <div className="big-mode-desc">
              {bigMode ? t.bigModeOnDesc : t.bigModeOffDesc}
            </div>
          </div>
        </div>

        <div className={`toggle-switch ${bigMode ? 'on' : ''}`}>
          <div className="toggle-circle" />
        </div>
      </div>
    </div>
  );
}
