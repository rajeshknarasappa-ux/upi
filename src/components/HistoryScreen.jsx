import React, { useState } from 'react';
import { TRANSLATIONS } from '../translations';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Search,
  X,
  Share2,
  RotateCcw
} from 'lucide-react';
import { copyTextSafe } from '../utils/upiHelpers';

export default function HistoryScreen({
  setCurrentScreen,
  lang,
  transactions,
  contacts,
  startSendFlow
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const getDisplayName = (tx) => {
    if (tx.contactId && t.contactNames?.[tx.contactId]) {
      return t.contactNames[tx.contactId];
    }
    return tx.contactName;
  };

  const totalSent = transactions
    .filter((tx) => tx.type === 'SENT')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const totalReceived = transactions
    .filter((tx) => tx.type === 'RECEIVED')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const filtered = transactions.filter((tx) => {
    if (filter !== 'ALL' && tx.type !== filter) return false;
    const q = search.toLowerCase().trim();
    if (!q) return true;
    const displayName = getDisplayName(tx).toLowerCase();
    return (
      displayName.includes(q) ||
      (tx.contactName || '').toLowerCase().includes(q) ||
      (tx.contactHandle || '').toLowerCase().includes(q) ||
      (tx.note || '').toLowerCase().includes(q) ||
      (tx.refId || '').toLowerCase().includes(q)
    );
  });

  const handlePayAgain = (tx) => {
    const matched = contacts.find(
      (c) =>
        c.id === tx.contactId ||
        c.handle.toLowerCase() === (tx.contactHandle || '').toLowerCase()
    );
    setSelectedTx(null);
    startSendFlow({
      contact: matched || {
        id: tx.contactId || `txc-${Date.now()}`,
        name: tx.contactName,
        handle: tx.contactHandle || 'user@demo',
        type: 'person',
        avatarBg: '#22c55e',
        avatarText: '#ffffff',
        initials: (tx.contactName || 'U').slice(0, 2).toUpperCase()
      },
      amount: String(tx.amount),
      note: tx.note || ''
    });
  };

  const handleShareReceipt = async (tx) => {
    const isSent = tx.type === 'SENT';
    const text = [
      `${t.appName} — ${t.txDetailsTitle}`,
      `${isSent ? t.sentTo : t.receivedFrom}: ${getDisplayName(tx)} (${tx.contactHandle || ''})`,
      `${t.amountToPay}: ₹${tx.amount}`,
      `${t.upiRefId}: ${tx.refId || tx.id}`,
      `${t.timeLabel}: ${tx.date}`,
      tx.note ? `${t.noteLabel}: ${tx.note}` : '',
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
      setCopiedReceipt(true);
      setTimeout(() => setCopiedReceipt(false), 2000);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <button type="button" className="back-btn" onClick={() => setCurrentScreen('home')}>
          <ArrowLeft size={18} />
          <span>{t.back}</span>
        </button>
        <h2 className="page-title">{t.history}</h2>
      </div>

      {/* Summary Strip */}
      <div className="summary-grid" style={{ marginBottom: '14px' }}>
        <div className="summary-card sent">
          <div className="summary-label">{t.totalSent}</div>
          <div className="summary-value">₹{totalSent.toLocaleString('en-IN')}</div>
        </div>
        <div className="summary-card received">
          <div className="summary-label">{t.totalReceived}</div>
          <div className="summary-value">₹{totalReceived.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: '#94a3b8' }} />
        <input
          type="text"
          placeholder={t.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {[
          { id: 'ALL', label: t.filterAll },
          { id: 'SENT', label: t.filterSent },
          { id: 'RECEIVED', label: t.filterReceived }
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            className={`filter-pill ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: '12px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>
          📜 {t.allTransactions} ({filtered.length})
        </h3>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-box">
          <p style={{ color: '#64748b', fontWeight: '600' }}>{t.noTransactions}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((tx) => {
            const isSent = tx.type === 'SENT';
            return (
              <div
                key={tx.id}
                className="history-card"
                onClick={() => {
                  setCopiedReceipt(false);
                  setSelectedTx(tx);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setCopiedReceipt(false);
                    setSelectedTx(tx);
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '12px',
                      backgroundColor: isSent ? '#fef2f2' : '#f0fdf4',
                      color: isSent ? '#ef4444' : '#16a34a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {isSent ? <ArrowUpRight size={24} /> : <ArrowDownLeft size={24} />}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '16px',
                        fontWeight: '800',
                        color: '#0f172a',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {isSent ? `${t.sentTo} ` : `${t.receivedFrom} `}
                      {getDisplayName(tx)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {tx.date} • {tx.note || 'Sahaj Transfer'}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div
                    style={{
                      fontSize: '18px',
                      fontWeight: '800',
                      color: isSent ? '#0f172a' : '#16a34a'
                    }}
                  >
                    {isSent ? `-₹${tx.amount}` : `+₹${tx.amount}`}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#16a34a',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '2px'
                    }}
                  >
                    <CheckCircle2 size={12} />
                    <span>{t.successful}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Transaction Receipt Modal */}
      {selectedTx && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                {t.txDetailsTitle}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedTx(null)}
                aria-label={t.close}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <div
                style={{
                  fontSize: '34px',
                  fontWeight: '800',
                  color: selectedTx.type === 'SENT' ? '#0f172a' : '#15803d'
                }}
              >
                {selectedTx.type === 'SENT' ? `-₹${selectedTx.amount}` : `+₹${selectedTx.amount}`}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#475569' }}>
                {selectedTx.type === 'SENT' ? t.sentTo : t.receivedFrom}{' '}
                {getDisplayName(selectedTx)}
              </div>
              {selectedTx.contactHandle && (
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {selectedTx.contactHandle}
                </div>
              )}
            </div>

            <div className="receipt-details-box" style={{ marginBottom: '16px' }}>
              <div className="receipt-row">
                <span>{t.statusLabel}</span>
                <strong style={{ color: '#15803d' }}>{t.successful}</strong>
              </div>
              <div className="receipt-row">
                <span>{t.upiRefId}</span>
                <strong>{selectedTx.refId || selectedTx.id}</strong>
              </div>
              <div className="receipt-row">
                <span>{t.timeLabel}</span>
                <strong>{selectedTx.date}</strong>
              </div>
              {selectedTx.note && (
                <div className="receipt-row">
                  <span>{t.noteLabel}</span>
                  <strong>{selectedTx.note}</strong>
                </div>
              )}
              <div className="receipt-row">
                <span>{t.modeLabel}</span>
                <strong>{t.demoModeTag}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                className="btn-block-primary"
                onClick={() => handlePayAgain(selectedTx)}
              >
                <RotateCcw size={18} />
                <span>{t.payAgain}</span>
              </button>
              <button
                type="button"
                className="btn-block-secondary"
                onClick={() => handleShareReceipt(selectedTx)}
              >
                <Share2 size={18} />
                <span>{copiedReceipt ? t.receiptCopied : t.shareReceipt}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
