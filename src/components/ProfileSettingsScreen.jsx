import React, { useState } from 'react';
import { TRANSLATIONS } from '../translations';
import {
  ArrowLeft,
  User,
  Wallet,
  Volume2,
  Lock,
  ZoomIn,
  ShieldAlert,
  RotateCcw,
  PlusCircle,
  Check
} from 'lucide-react';

export default function ProfileSettingsScreen({
  setCurrentScreen,
  lang,
  setLang,
  bigMode,
  setBigMode,
  profile,
  setProfile,
  settings,
  setSettings,
  resetDemoData
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const [name, setName] = useState(profile.name || '');
  const [upiId, setUpiId] = useState(profile.upiId || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [village, setVillage] = useState(profile.village || '');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfile({
      name: name.trim() || 'Demo User',
      upiId: upiId.trim() || 'demo.user@sahajupi',
      phone: phone.trim() || '+91 98765 00000',
      village: village.trim()
    });
    showToast(t.profileSaved);
  };

  const handleAddDemoMoney = () => {
    setSettings((prev) => ({
      ...prev,
      demoBalance: Number(prev.demoBalance || 0) + 1000
    }));
    showToast(t.demoMoneyAdded);
  };

  const handleReset = () => {
    if (window.confirm(t.resetDataConfirm)) {
      resetDemoData();
      setName('Demo User');
      setUpiId('demo.user@sahajupi');
      setPhone('+91 98765 00000');
      setVillage('Rampur');
      showToast(t.resetDone);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <button type="button" className="back-btn" onClick={() => setCurrentScreen('home')}>
          <ArrowLeft size={18} />
          <span>{t.back}</span>
        </button>
        <h2 className="page-title">{t.profileSettings}</h2>
      </div>

      {toastMsg && <div className="toast-banner">{toastMsg}</div>}

      {/* Demo Mode Notice */}
      <div className="settings-notice-card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '800', color: '#92400e', marginBottom: '4px' }}>
          <ShieldAlert size={18} />
          <span>{t.demoNoticeTitle}</span>
        </div>
        <p style={{ fontSize: '12px', color: '#78350f', lineHeight: 1.4 }}>{t.demoNoticeDesc}</p>
      </div>

      {/* Demo Wallet */}
      <div className="settings-card" style={{ marginBottom: '16px' }}>
        <div className="settings-card-title">
          <Wallet size={18} color="#15803d" />
          <span>{t.demoWalletTitle}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '14px', color: '#475569', fontWeight: '600' }}>
            {t.demoBalanceLabel}
          </span>
          <span style={{ fontSize: '26px', fontWeight: '800', color: '#15803d' }}>
            ₹{Number(settings.demoBalance || 0).toLocaleString('en-IN')}
          </span>
        </div>
        <button type="button" className="btn-block-secondary" onClick={handleAddDemoMoney}>
          <PlusCircle size={18} />
          <span>{t.addDemoMoney}</span>
        </button>
      </div>

      {/* My Profile */}
      <div className="settings-card" style={{ marginBottom: '16px' }}>
        <div className="settings-card-title">
          <User size={18} color="#15803d" />
          <span>{t.myProfile}</span>
        </div>

        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div>
            <label className="form-label" htmlFor="prof-name">{t.yourName}</label>
            <input
              id="prof-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label" htmlFor="prof-upi">{t.yourUpiId}</label>
            <input
              id="prof-upi"
              type="text"
              className="form-input"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label className="form-label" htmlFor="prof-phone">{t.yourPhone}</label>
              <input
                id="prof-phone"
                type="tel"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="prof-village">{t.yourVillage}</label>
              <input
                id="prof-village"
                type="text"
                className="form-input"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn-block-primary" style={{ marginTop: '4px' }}>
            <Check size={18} />
            <span>{t.save}</span>
          </button>
        </form>
      </div>

      {/* App Preferences */}
      <div className="settings-card" style={{ marginBottom: '16px' }}>
        <div className="settings-card-title">
          <ZoomIn size={18} color="#15803d" />
          <span>{t.preferencesTitle}</span>
        </div>

        {/* Language */}
        <div style={{ marginBottom: '14px' }}>
          <span className="form-label">{t.languageLabel}</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            {[
              { code: 'en', label: 'English' },
              { code: 'hi', label: 'हिन्दी' },
              { code: 'kn', label: 'ಕನ್ನಡ' }
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                className={`type-toggle-btn ${lang === item.code ? 'active' : ''}`}
                onClick={() => setLang(item.code)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Big Mode Toggle */}
        <div
          className="setting-toggle-row"
          onClick={() => setBigMode(!bigMode)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setBigMode(!bigMode);
            }
          }}
        >
          <div>
            <div style={{ fontWeight: '700', fontSize: '15px', color: '#0f172a' }}>{t.bigMode}</div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>{t.bigModeOffDesc}</div>
          </div>
          <div className={`toggle-switch ${bigMode ? 'on' : ''}`}>
            <div className="toggle-circle" />
          </div>
        </div>

        {/* Sound Toggle */}
        <div
          className="setting-toggle-row"
          onClick={() => setSettings((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSettings((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
            }
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Volume2 size={18} color="#15803d" />
            <div>
              <div style={{ fontWeight: '700', fontSize: '15px', color: '#0f172a' }}>
                {t.soundFeedbackLabel}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>{t.soundFeedbackDesc}</div>
            </div>
          </div>
          <div className={`toggle-switch ${settings.soundEnabled ? 'on' : ''}`}>
            <div className="toggle-circle" />
          </div>
        </div>

        {/* Demo PIN Toggle */}
        <div
          className="setting-toggle-row"
          style={{ borderBottom: 'none', paddingBottom: 0 }}
          onClick={() => setSettings((p) => ({ ...p, demoPinEnabled: !p.demoPinEnabled }))}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSettings((p) => ({ ...p, demoPinEnabled: !p.demoPinEnabled }));
            }
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={18} color="#15803d" />
            <div>
              <div style={{ fontWeight: '700', fontSize: '15px', color: '#0f172a' }}>
                {t.demoPinToggleLabel}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>{t.demoPinToggleDesc}</div>
            </div>
          </div>
          <div className={`toggle-switch ${settings.demoPinEnabled ? 'on' : ''}`}>
            <div className="toggle-circle" />
          </div>
        </div>
      </div>

      {/* Reset Demo Data */}
      <button type="button" className="btn-danger-outline" onClick={handleReset}>
        <RotateCcw size={18} />
        <span>{t.resetDataBtn}</span>
      </button>
    </div>
  );
}
