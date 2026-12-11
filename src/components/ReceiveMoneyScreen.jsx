import React, { useState, useEffect, useRef } from 'react';
import { TRANSLATIONS } from '../translations';
import { ArrowLeft, Copy, Check, Share2, QrCode, Download, PlusCircle } from 'lucide-react';
import QRCode from 'qrcode';
import { buildUpiUri, copyTextSafe, formatNowDate } from '../utils/upiHelpers';

export default function ReceiveMoneyScreen({
  setCurrentScreen,
  lang,
  profile,
  savedQr,
  addTransaction
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const canvasRef = useRef(null);

  const upiId = savedQr?.upiId || profile?.upiId || 'demo.user@sahajupi';
  const userName = savedQr?.userName || profile?.name || 'Demo User';
  const upiUri = savedQr?.upiUri || buildUpiUri({ upiId, name: userName });
  const qrDataUrl = savedQr?.qrDataUrl || '';

  // Canvas fallback only if savedQr image is not yet ready
  useEffect(() => {
    if (!qrDataUrl && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, upiUri, {
        width: 240,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' }
      }).catch(() => {});
    }
  }, [qrDataUrl, upiUri]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const handleCopy = async () => {
    const ok = await copyTextSafe(upiId);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    const shareText = `${t.appName} — ${userName}\nUPI ID: ${upiId}\n${upiUri}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${t.appName} - ${t.myQrCode}`,
          text: shareText
        });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    const ok = await copyTextSafe(shareText);
    if (ok) {
      showToast(t.qrSharedMsg);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `sahaj-upi-${upiId.replace(/[^a-z0-9]/gi, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSimulateReceive = () => {
    const refId = `SHJ${Math.floor(100000000 + Math.random() * 900000000)}`;
    addTransaction({
      id: `tx-${Date.now()}`,
      refId,
      contactId: 'ramesh',
      contactName: 'Ramesh',
      contactHandle: 'ramesh@demo',
      amount: 100,
      type: 'RECEIVED',
      date: formatNowDate(),
      status: 'SUCCESS',
      note: 'QR Demo Payment'
    });
    showToast(t.simulateReceiveSuccess);
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <button type="button" className="back-btn" onClick={() => setCurrentScreen('home')}>
          <ArrowLeft size={18} />
          <span>{t.back}</span>
        </button>
        <h2 className="page-title">{t.receiveMoney}</h2>
      </div>

      {toastMsg && <div className="toast-banner">{toastMsg}</div>}

      <div className="qr-container">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: '#15803d',
            fontWeight: '800',
            fontSize: '18px',
            marginBottom: '4px'
          }}
        >
          <QrCode size={22} />
          <span>{t.myQrCode}</span>
        </div>
        <p style={{ fontSize: '13px', color: '#64748b' }}>{t.scanToPayMe}</p>

        {/* Permanent Scannable High-Contrast QR Code */}
        <div className="qr-box-real">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`UPI QR for ${upiId}`}
              style={{ width: '180px', height: '180px', display: 'block', margin: '0 auto' }}
            />
          ) : (
            <canvas ref={canvasRef} style={{ width: '180px', height: '180px' }} />
          )}
          <div
            style={{
              fontSize: '12px',
              fontWeight: '800',
              color: '#15803d',
              backgroundColor: '#dcfce7',
              padding: '4px 10px',
              borderRadius: '6px',
              marginTop: '8px',
              display: 'inline-block'
            }}
          >
            SAHAJ UPI QR
          </div>
        </div>

        {/* UPI ID Badge & Copy Button */}
        <div
          style={{
            backgroundColor: '#f1f5f9',
            borderRadius: '12px',
            padding: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            border: '1px solid #cbd5e1',
            textAlign: 'left'
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
              {t.myUpiId}
            </div>
            <div
              style={{
                fontSize: '15px',
                fontWeight: '800',
                color: '#0f172a',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {upiId}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            style={{
              backgroundColor: copied ? '#15803d' : '#ffffff',
              color: copied ? '#ffffff' : '#0f172a',
              border: '2px solid #cbd5e1',
              borderRadius: '8px',
              padding: '8px 12px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              flexShrink: 0
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? t.copied : t.copyId}</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button
          type="button"
          className="btn-block-primary"
          style={{ background: '#0891b2' }}
          onClick={handleShare}
        >
          <Share2 size={20} />
          <span>{t.shareQr}</span>
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <button type="button" className="btn-block-secondary" onClick={handleDownloadQr}>
            <Download size={18} />
            <span>{t.downloadQr}</span>
          </button>

          <button type="button" className="btn-block-secondary" onClick={handleSimulateReceive}>
            <PlusCircle size={18} />
            <span>{t.simulateReceiveBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
