import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HomeScreen from './components/HomeScreen';
import SendMoneyScreen from './components/SendMoneyScreen';
import ReceiveMoneyScreen from './components/ReceiveMoneyScreen';
import MyPeopleScreen from './components/MyPeopleScreen';
import HistoryScreen from './components/HistoryScreen';
import ProfileSettingsScreen from './components/ProfileSettingsScreen';
import BottomNav from './components/BottomNav';
import {
  MOCK_CONTACTS,
  INITIAL_TRANSACTIONS,
  INITIAL_PROFILE,
  INITIAL_SETTINGS,
  AVATAR_COLORS
} from './mockData';
import { loadFromStorage, saveToStorage, getInitials, buildUpiUri } from './utils/upiHelpers';
import QRCode from 'qrcode';

const STORAGE_KEYS = {
  lang: 'sahaj_upi_lang',
  bigMode: 'sahaj_upi_big_mode',
  profile: 'sahaj_upi_profile',
  settings: 'sahaj_upi_settings',
  contacts: 'sahaj_upi_contacts',
  transactions: 'sahaj_upi_transactions',
  savedQr: 'sahaj_upi_saved_qr'
};

export default function App() {
  const [lang, setLang] = useState(() => loadFromStorage(STORAGE_KEYS.lang, 'en'));
  const [bigMode, setBigMode] = useState(() => loadFromStorage(STORAGE_KEYS.bigMode, false));
  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.profile, INITIAL_PROFILE)
  );
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.settings, INITIAL_SETTINGS)
  );
  const [contacts, setContacts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.contacts, MOCK_CONTACTS)
  );
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [savedQr, setSavedQr] = useState(() =>
    loadFromStorage(STORAGE_KEYS.savedQr, null)
  );

  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedContact, setSelectedContact] = useState(null);
  const [prefilledAmount, setPrefilledAmount] = useState('');
  const [prefilledNote, setPrefilledNote] = useState('');
  const [openScannerOnSend, setOpenScannerOnSend] = useState(false);

  // Sync Big Mode class with body and persist
  useEffect(() => {
    if (bigMode) {
      document.body.classList.add('big-mode');
    } else {
      document.body.classList.remove('big-mode');
    }
    saveToStorage(STORAGE_KEYS.bigMode, bigMode);
  }, [bigMode]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.contacts, contacts);
  }, [contacts]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.transactions, transactions);
  }, [transactions]);

  // Generate and permanently save QR data for the user's fixed UPI ID
  useEffect(() => {
    const upiId = profile?.upiId || INITIAL_PROFILE.upiId;
    const userName = profile?.name || INITIAL_PROFILE.name;
    const targetUri = buildUpiUri({ upiId, name: userName });

    if (
      savedQr &&
      savedQr.upiId === upiId &&
      savedQr.upiUri === targetUri &&
      savedQr.qrDataUrl
    ) {
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(targetUri, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    })
      .then((qrDataUrl) => {
        if (cancelled) return;
        const nextQr = {
          upiId,
          userName,
          upiUri: targetUri,
          qrDataUrl
        };
        setSavedQr(nextQr);
        saveToStorage(STORAGE_KEYS.savedQr, nextQr);
      })
      .catch(() => {
        // Ignore generation failure
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.upiId, profile?.name, savedQr]);

  const addTransaction = (newTx) => {
    setTransactions((prev) => [newTx, ...prev]);
    setSettings((prev) => ({
      ...prev,
      demoBalance:
        newTx.type === 'SENT'
          ? Math.max(0, prev.demoBalance - Number(newTx.amount || 0))
          : prev.demoBalance + Number(newTx.amount || 0)
    }));
  };

  const addContact = (contactData) => {
    const cleanName = contactData.name.trim();
    const cleanHandle =
      (contactData.handle || '').trim() ||
      `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}@demo`;
    const colorIdx = contacts.length % AVATAR_COLORS.length;
    const newContact = {
      id: `contact-${Date.now()}`,
      name: cleanName,
      handle: cleanHandle,
      phone: (contactData.phone || '').trim() || '+91 90000 00000',
      type: contactData.type === 'shop' ? 'shop' : 'person',
      avatarBg: AVATAR_COLORS[colorIdx],
      avatarText: '#ffffff',
      initials: getInitials(cleanName),
      description: contactData.type === 'shop' ? 'Shop' : 'Contact'
    };
    setContacts((prev) => [newContact, ...prev]);
    return newContact;
  };

  const updateContact = (id, updated) => {
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const cleanName = updated.name.trim();
        return {
          ...c,
          name: cleanName,
          handle: updated.handle.trim() || c.handle,
          phone: updated.phone.trim(),
          type: updated.type === 'shop' ? 'shop' : 'person',
          initials: getInitials(cleanName)
        };
      })
    );
  };

  const deleteContact = (id) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const resetDemoData = () => {
    setProfile(INITIAL_PROFILE);
    setSettings(INITIAL_SETTINGS);
    setContacts(MOCK_CONTACTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setSelectedContact(null);
    setPrefilledAmount('');
    setPrefilledNote('');
  };

  const startSendFlow = ({ contact = null, amount = '', note = '', openScanner = false } = {}) => {
    setSelectedContact(contact);
    setPrefilledAmount(amount);
    setPrefilledNote(note);
    setOpenScannerOnSend(openScanner);
    setCurrentScreen('send');
  };

  return (
    <div id="app-root">
      <Header
        lang={lang}
        setLang={setLang}
        currentScreen={currentScreen}
        setCurrentScreen={setCurrentScreen}
      />

      {currentScreen === 'home' && (
        <HomeScreen
          setCurrentScreen={setCurrentScreen}
          lang={lang}
          bigMode={bigMode}
          setBigMode={setBigMode}
          setSelectedContact={setSelectedContact}
          startSendFlow={startSendFlow}
          demoBalance={settings.demoBalance}
        />
      )}

      {currentScreen === 'send' && (
        <SendMoneyScreen
          setCurrentScreen={setCurrentScreen}
          lang={lang}
          contacts={contacts}
          addContact={addContact}
          selectedContact={selectedContact}
          setSelectedContact={setSelectedContact}
          prefilledAmount={prefilledAmount}
          setPrefilledAmount={setPrefilledAmount}
          prefilledNote={prefilledNote}
          setPrefilledNote={setPrefilledNote}
          openScannerOnSend={openScannerOnSend}
          setOpenScannerOnSend={setOpenScannerOnSend}
          addTransaction={addTransaction}
          settings={settings}
        />
      )}

      {currentScreen === 'receive' && (
        <ReceiveMoneyScreen
          setCurrentScreen={setCurrentScreen}
          lang={lang}
          profile={profile}
          savedQr={savedQr}
          addTransaction={addTransaction}
        />
      )}

      {currentScreen === 'people' && (
        <MyPeopleScreen
          setCurrentScreen={setCurrentScreen}
          lang={lang}
          contacts={contacts}
          addContact={addContact}
          updateContact={updateContact}
          deleteContact={deleteContact}
          startSendFlow={startSendFlow}
        />
      )}

      {currentScreen === 'history' && (
        <HistoryScreen
          setCurrentScreen={setCurrentScreen}
          lang={lang}
          transactions={transactions}
          contacts={contacts}
          startSendFlow={startSendFlow}
        />
      )}

      {currentScreen === 'settings' && (
        <ProfileSettingsScreen
          setCurrentScreen={setCurrentScreen}
          lang={lang}
          setLang={setLang}
          bigMode={bigMode}
          setBigMode={setBigMode}
          profile={profile}
          setProfile={setProfile}
          settings={settings}
          setSettings={setSettings}
          resetDemoData={resetDemoData}
        />
      )}

      <BottomNav
        currentScreen={currentScreen}
        setCurrentScreen={(screen) => {
          if (screen === 'send') {
            startSendFlow({ contact: null, amount: '', note: '', openScanner: false });
          } else {
            setCurrentScreen(screen);
          }
        }}
        lang={lang}
      />
    </div>
  );
}
