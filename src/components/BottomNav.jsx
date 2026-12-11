import React from 'react';
import { TRANSLATIONS } from '../translations';
import { Home, Send, QrCode, Users, Clock } from 'lucide-react';

export default function BottomNav({ currentScreen, setCurrentScreen, lang }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const navs = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'send', label: t.navSend, icon: Send },
    { id: 'receive', label: t.navReceive, icon: QrCode },
    { id: 'people', label: t.navPeople, icon: Users },
    { id: 'history', label: t.navHistory, icon: Clock }
  ];

  return (
    <nav className="bottom-nav">
      {navs.map((item) => {
        const IconComponent = item.icon;
        const isActive = currentScreen === item.id;
        return (
          <button
            key={item.id}
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setCurrentScreen(item.id)}
            aria-label={item.label}
          >
            <IconComponent className="nav-icon" size={24} />
            <span className="nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
