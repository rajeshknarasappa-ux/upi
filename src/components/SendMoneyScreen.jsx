import React, { useState } from 'react';
import { TRANSLATIONS } from '../translations';
import { AVATAR_COLORS } from '../mockData';
import {
  ArrowLeft,
  CheckCircle2,
  Search,
  Store,
  ShieldCheck,
  QrCode,
  AlertCircle,
  Share2,
  Lock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QrScannerModal from './QrScannerModal';
import { copyTextSafe, formatNowDate, getInitials, playSuccessChime } from '../utils/upiHelpers';

export default function SendMoneyScreen({
  setCurrentScreen,
  lang,
  contacts,
  addContact,
  selectedContact,
  setSelectedContact,
  prefilledAmount,
  setPrefilledAmount,
  prefilledNote,
  setPrefilledNote,
  openScannerOnSend,
  addTransaction,
  settings
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  // Step flow: 1: WHO, 2: HOW MUCH, 3: CONFIRM, 4: DONE
  const [step, setStep] = useState(selectedContact ? 2 : 1);
  const [contact, setContact] = useState(selectedContact || null);
  const [amount, setAmount] = useState(prefilledAmount || '100');
  const [note, setNote] = useState(prefilledNote || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [amountError, setAmountError] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [saveNewContact, setSaveNewContact] = useState(true);
  const [scannerOpen, setScannerOpen] = useState(Boolean(openScannerOnSend));
  const [lastTx, setLastTx] = useState(null);
  const [receiptCopied, setReceiptCopied] = useState(false);

  const getTranslatedName = (c) => {
    if (!c) return '';
    return t.contactNames?.[c.id] || c.name;
  };

  const filteredContacts = contacts.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const translated = getTranslatedName(c).toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      translated.includes(q) ||
      c.handle.toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q)
    );
  });

  const handleSelectContact = (c) => {
    setContact(c);
    setAmountError('');
    setPinError('');
    setStep(2);
  };

  const handleQrScanSuccess = (parsed) => {
    setScannerOpen(false);
    const existing = contacts.find(
      (c) => c.handle.toLowerCase() === parsed.upiId.toLowerCase()
    );
    if (existing) {
      setContact(existing);
    } else {
      setContact({
        id: `qr-${Date.now()}`,
        name: parsed.name || parsed.upiId.split('@')[0],
        handle: parsed.upiId,
        phone: '',
        type: 'person',
        avatarBg: AVATAR_COLORS[0],
        avatarText: '#ffffff',
        initials: getInitials(parsed.name || parsed.upiId),
        isNewFromQr: true
      });
      setSaveNewContact(true);
    }

    if (parsed.amount && Number(parsed.amount) > 0) {
      setAmount(parsed.amount);
    }
    if (parsed.note) {
      setNote(parsed.note);
    }
    setAmountError('');
    setStep(2);
  };

  const handleAmountSubmit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!amount || Number.isNaN(num) || num <= 0) {
      setAmountError(t.invalidAmount);
      return;
    }
    if (num > Number(settings?.demoBalance ?? 0)) {
      setAmountError(t.insufficientBalance);
      return;
    }
    setAmountError('');
    setPinInput('');
    setPinError('');
    setStep(3);
  };

  const handleConfirmPay = () => {
    if (settings?.demoPinEnabled) {
      const expectedPin = settings.demoPin || '1234';
      if (pinInput.trim() !== expectedPin) {
        setPinError(t.wrongDemoPin);
        return;
      }
    }

    let finalContact = contact;
    if (contact?.isNewFromQr && saveNewContact && addContact) {
      finalContact = addContact({
        name: contact.name,
        handle: contact.handle,
        phone: '',
        type: 'person'
      });
      setContact(finalContact);
    }

    const refId = `SHJ${Math.floor(100000000 + Math.random() * 900000000)}`;
    const dateStr = formatNowDate();
    const txPayload = {
      id: `tx-${Date.now()}`,
      refId,
      contactId: finalContact?.id,
      contactName: finalContact?.name || 'UPI User',
      contactHandle: finalContact?.handle || '',
      amount: Number(amount),
      type: 'SENT',
      date: dateStr,
      status: 'SUCCESS',
      note: note.trim() || t.paymentViaSahaj
    };

    if (addTransaction && finalContact) {
      addTransaction(txPayload);
    }
    setLastTx(txPayload);

    if (settings?.soundEnabled) {
      playSuccessChime();
    }

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // Confetti optional
    }

    setStep(4);
  };

  const handleShareReceipt = async () => {
    if (!lastTx) return;
    const text = [
      `${t.appName} — ${t.txDetailsTitle}`,
      `${t.sentTo}: ${getTranslatedName(contact)} (${contact?.handle})`,
      `${t.amountToPay}: ₹${lastTx.amount}`,
      `${t.upiRefId}: ${lastTx.refId}`,
      `${t.timeLabel}: ${lastTx.date}`,
      lastTx.note ? `${t.noteLabel}: ${lastTx.note}` : '',
      `[${t.demoModeTag}]`
    ]
      .filter(Boolean)
      .join('\n');

    try {
      if (navigator.share) {
        await navigator.share({ title: t.txDetailsTitle, text });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    const ok = await copyTextSafe(text);
    if (ok) {
      setReceiptCopied(true);
      setTimeout(() => setReceiptCopied(false), 2000);
    }
  };

  const resetForAnother = () => {
    setSelectedContact(null);
    setPrefilledAmount('');
    setPrefilledNote('');
    setStep(1);
    setContact(null);
    setAmount('100');
    setNote('');
    setAmountError('');
    setPinInput('');
    setPinError('');
    setLastTx(null);
  };

  return (
    <div className="main-content">
      {/* Page Header */}
      <div className="page-header">
        <button
          type="button"
          className="back-btn"
          onClick={() => {
            if (step > 1 && step < 4) {
              setStep(step - 1);
            } else {
              setSelectedContact(null);
              setPrefilledAmount('');
              setPrefilledNote('');
              setCurrentScreen('home');
            }
          }}
        >
          <ArrowLeft size={18} />
          <span>{t.back}</span>
        </button>
        <h2 className="page-title">{t.sendMoney}</h2>
      </div>

      {/* Step Indicator */}
      <div
        style={{
          backgroundColor: '#e2e8f0',
          borderRadius: '10px',
          padding: '8px 12px',
          fontSize: '12px',
          fontWeight: '700',
          color: '#475569',
          textAlign: 'center',
          marginBottom: '16px'
        }}
      >
        {t.stepIndicator}
      </div>

      {/* STEP 1: WHO */}
      {step === 1 && (
        <div>
          <div style={{ marginBottom: '14px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>{t.stepWho}</h3>
            <p style={{ fontSize: '13px', color: '#64748b' }}>{t.stepWhoSub}</p>
          </div>

          {/* Scan QR Button */}
          <button
            type="button"
            className="scan-qr-banner"
            onClick={() => setScannerOpen(true)}
          >
            <div className="scan-qr-icon">
              <QrCode size={24} />
            </div>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <div style={{ fontWeight: '800', fontSize: '16px', color: '#0f172a' }}>
                {t.scanQrBtn}
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>{t.scanQrSub}</div>
            </div>
          </button>

          {/* Search Box */}
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Contact List */}
          <div>
            {filteredContacts.length === 0 ? (
              <div className="empty-state-box">
                <p style={{ color: '#64748b', fontWeight: '600', marginBottom: '10px' }}>
                  {t.noContactsFound}
                </p>
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={() => setCurrentScreen('people')}
                >
                  {t.addPerson}
                </button>
              </div>
            ) : (
              filteredContacts.map((c) => (
                <div
                  key={c.id}
                  className="contact-card"
                  onClick={() => handleSelectContact(c)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectContact(c);
                    }
                  }}
                >
                  <div className="contact-info">
                    <div
                      className="contact-avatar"
                      style={{ backgroundColor: c.avatarBg, color: c.avatarText }}
                    >
                      {c.type === 'shop' ? <Store size={22} /> : c.initials}
                    </div>
                    <div>
                      <div className="contact-name">{getTranslatedName(c)}</div>
                      <div className="contact-handle">{c.handle}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="pay-btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectContact(c);
                    }}
                  >
                    {t.payPerson}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* STEP 2: HOW MUCH */}
      {step === 2 && contact && (
        <div>
          <div style={{ marginBottom: '12px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>{t.stepAmount}</h3>
            <p style={{ fontSize: '14px', color: '#475569' }}>
              {t.stepAmountSub}{' '}
              <strong style={{ color: '#15803d' }}>{getTranslatedName(contact)}</strong> (
              {contact.handle})
            </p>
          </div>

          <form onSubmit={handleAmountSubmit}>
            <div className="amount-input-box">
              <span className="currency-symbol">₹</span>
              <input
                type="number"
                min="1"
                step="1"
                className="amount-input"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (amountError) setAmountError('');
                }}
                autoFocus
              />
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', fontWeight: '600' }}>
                {t.demoBalanceLabel}: ₹{Number(settings?.demoBalance ?? 0).toLocaleString('en-IN')}
              </div>
            </div>

            {amountError && (
              <div className="alert-error" style={{ marginBottom: '14px' }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{amountError}</span>
              </div>
            )}

            <div className="quick-chip-container">
              {[50, 100, 200, 500, 1000].map((val) => {
                const isSelected = Number(amount) === val;
                return (
                  <button
                    type="button"
                    key={val}
                    className={`quick-chip ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setAmount(val.toString());
                      setAmountError('');
                    }}
                  >
                    ₹{val}
                  </button>
                );
              })}
            </div>

            {/* Optional Note */}
            <div style={{ marginBottom: '18px' }}>
              <label
                htmlFor="payment-note-input"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#475569',
                  marginBottom: '6px'
                }}
              >
                {t.paymentNoteLabel}
              </label>
              <input
                id="payment-note-input"
                type="text"
                className="form-input"
                placeholder={t.paymentNotePlaceholder}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={50}
              />
            </div>

            <button type="submit" className="btn-block-primary">
              {t.continue} →
            </button>
          </form>
        </div>
      )}

      {/* STEP 3: CONFIRM */}
      {step === 3 && contact && (
        <div>
          <div style={{ marginBottom: '16px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>{t.stepConfirm}</h3>
            <p style={{ fontSize: '13px', color: '#64748b' }}>{t.stepConfirmSub}</p>
          </div>

          <div
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '24px',
              border: '3px solid #16a34a',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
              textAlign: 'center',
              marginBottom: '16px'
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: contact.avatarBg,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: '800',
                margin: '0 auto 12px auto'
              }}
            >
              {contact.type === 'shop' ? <Store size={28} /> : contact.initials}
            </div>
            <h4 style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a' }}>
              {getTranslatedName(contact)}
            </h4>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>
              {contact.handle}
            </p>

            <div
              style={{
                borderTop: '2px dashed #e2e8f0',
                borderBottom: '2px dashed #e2e8f0',
                padding: '16px 0',
                margin: '16px 0'
              }}
            >
              <span style={{ fontSize: '14px', color: '#64748b', display: 'block' }}>
                {t.amountToPay}
              </span>
              <span style={{ fontSize: '38px', fontWeight: '800', color: '#15803d' }}>
                ₹{amount}
              </span>
              {note.trim() && (
                <div style={{ fontSize: '13px', color: '#475569', marginTop: '6px' }}>
                  {t.noteLabel}: <strong>{note.trim()}</strong>
                </div>
              )}
            </div>

            <div
              style={{
                fontSize: '12px',
                color: '#15803d',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <ShieldCheck size={16} />
              <span>{t.safeSecuredBy}</span>
            </div>
          </div>

          {contact.isNewFromQr && (
            <label className="checkbox-row" style={{ marginBottom: '14px' }}>
              <input
                type="checkbox"
                checked={saveNewContact}
                onChange={(e) => setSaveNewContact(e.target.checked)}
              />
              <span>{t.saveContactOption}</span>
            </label>
          )}

          {settings?.demoPinEnabled && (
            <div className="pin-box" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: '700', fontSize: '14px' }}>
                <Lock size={16} color="#15803d" />
                <span>{t.enterDemoPin}</span>
              </div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError('');
                }}
                placeholder="••••"
                className="form-input"
                style={{ textAlign: 'center', fontSize: '22px', letterSpacing: '8px', fontWeight: '800' }}
              />
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                {t.demoPinHint}: <strong>{settings.demoPin || '1234'}</strong>
              </div>
              {pinError && (
                <div className="alert-error" style={{ marginTop: '8px' }}>
                  <AlertCircle size={16} />
                  <span>{pinError}</span>
                </div>
              )}
            </div>
          )}

          <button type="button" className="btn-block-primary" onClick={handleConfirmPay}>
            {t.payNow}
          </button>
        </div>
      )}

      {/* STEP 4: DONE */}
      {step === 4 && contact && lastTx && (
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              backgroundColor: '#dcfce7',
              color: '#15803d',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
              border: '4px solid #86efac'
            }}
          >
            <CheckCircle2 size={54} />
          </div>

          <h3 style={{ fontSize: '24px', fontWeight: '800', color: '#15803d', marginBottom: '6px' }}>
            {t.stepDone}
          </h3>
          <p style={{ fontSize: '15px', color: '#475569', marginBottom: '20px' }}>
            {t.sentText} <strong>₹{lastTx.amount}</strong> {t.toText}{' '}
            <strong>{getTranslatedName(contact)}</strong>
          </p>

          <div
            style={{
              backgroundColor: '#f8fafc',
              borderRadius: '16px',
              padding: '16px',
              border: '2px solid #cbd5e1',
              textAlign: 'left',
              marginBottom: '20px',
              fontSize: '13px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#64748b' }}>{t.upiRefId}:</span>
              <span style={{ fontWeight: '700' }}>{lastTx.refId}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#64748b' }}>{t.timeLabel}:</span>
              <span style={{ fontWeight: '700' }}>{lastTx.date}</span>
            </div>
            {lastTx.note && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>{t.noteLabel}:</span>
                <span style={{ fontWeight: '700' }}>{lastTx.note}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>{t.demoBalanceLabel}:</span>
              <span style={{ fontWeight: '800', color: '#15803d' }}>
                ₹{Number(settings?.demoBalance ?? 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button type="button" className="btn-block-secondary" onClick={handleShareReceipt}>
              <Share2 size={18} />
              <span>{receiptCopied ? t.receiptCopied : t.shareReceipt}</span>
            </button>
            <button type="button" className="btn-block-primary" onClick={resetForAnother}>
              {t.sendAnother}
            </button>
            <button
              type="button"
              style={{
                width: '100%',
                background: '#ffffff',
                color: '#334155',
                border: '2px solid #cbd5e1',
                padding: '14px',
                borderRadius: '14px',
                fontWeight: '800',
                fontSize: '16px',
                cursor: 'pointer'
              }}
              onClick={() => {
                setSelectedContact(null);
                setPrefilledAmount('');
                setPrefilledNote('');
                setCurrentScreen('home');
              }}
            >
              {t.goHome}
            </button>
          </div>
        </div>
      )}

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleQrScanSuccess}
        lang={lang}
      />
    </div>
  );
}
