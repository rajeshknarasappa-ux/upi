import React, { useState, useEffect, useRef } from 'react';
import { TRANSLATIONS } from '../translations';
import { X, Camera, Upload, QrCode, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';
import { parseUpiQr } from '../utils/upiHelpers';

export default function QrScannerModal({ isOpen, onClose, onScanSuccess, lang }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const [activeTab, setActiveTab] = useState('camera');
  const [cameraError, setCameraError] = useState('');
  const [cameraLoading, setCameraLoading] = useState(true);
  const [uploadError, setUploadError] = useState('');
  const [pasteInput, setPasteInput] = useState('');
  const [pasteError, setPasteError] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const fileInputRef = useRef(null);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen || activeTab !== 'camera') {
      stopCamera();
      return;
    }

    let cancelled = false;

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!cancelled) {
          setCameraLoading(false);
          setCameraError(t.cameraDenied);
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (cancelled) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraLoading(false);

        const scanFrame = () => {
          if (cancelled) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = jsQR(imageData.data, imageData.width, imageData.height);
              if (code && code.data) {
                const parsed = parseUpiQr(code.data);
                if (parsed) {
                  stopCamera();
                  onScanSuccess(parsed);
                  return;
                }
              }
            }
          }
          rafRef.current = requestAnimationFrame(scanFrame);
        };
        rafRef.current = requestAnimationFrame(scanFrame);
      } catch {
        if (!cancelled) {
          setCameraLoading(false);
          setCameraError(t.cameraDenied);
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, activeTab, onScanSuccess, t.cameraDenied]);

  if (!isOpen) return null;

  const handleImageUpload = (e) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setUploadError(t.qrNotFound);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code && code.data) {
          const parsed = parseUpiQr(code.data);
          if (parsed) {
            onScanSuccess(parsed);
            return;
          }
        }
        setUploadError(t.qrNotFound);
      };
      img.onerror = () => setUploadError(t.qrNotFound);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handlePasteSubmit = (e) => {
    e.preventDefault();
    setPasteError('');
    const parsed = parseUpiQr(pasteInput);
    if (!parsed) {
      setPasteError(t.invalidQrError);
      return;
    }
    onScanSuccess(parsed);
  };

  const demoQrs = [
    {
      label: 'Kirana Store • ₹250',
      uri: 'upi://pay?pa=kirana@demo&pn=Kirana%20Store&am=250&tn=Grocery'
    },
    {
      label: 'Milk Shop • ₹60',
      uri: 'upi://pay?pa=milkshop@demo&pn=Milk%20Shop&am=60&tn=Fresh%20Milk'
    },
    {
      label: 'Ramesh • Any ₹',
      uri: 'upi://pay?pa=ramesh@demo&pn=Ramesh'
    }
  ];

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={t.qrScannerTitle}>
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <QrCode size={22} color="#15803d" />
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
              {t.qrScannerTitle}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="modal-tabs">
          <button
            type="button"
            className={`modal-tab ${activeTab === 'camera' ? 'active' : ''}`}
            onClick={() => {
              setCameraError('');
              setCameraLoading(true);
              setActiveTab('camera');
            }}
          >
            <Camera size={15} />
            <span>{t.cameraScanTab}</span>
          </button>
          <button
            type="button"
            className={`modal-tab ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <Upload size={15} />
            <span>{t.uploadImageTab}</span>
          </button>
          <button
            type="button"
            className={`modal-tab ${activeTab === 'paste' ? 'active' : ''}`}
            onClick={() => setActiveTab('paste')}
          >
            <QrCode size={15} />
            <span>{t.pasteQrTab}</span>
          </button>
        </div>

        {/* Camera Tab */}
        {activeTab === 'camera' && (
          <div>
            {cameraError ? (
              <div className="alert-warning">
                <AlertCircle size={20} style={{ flexShrink: 0 }} />
                <span>{cameraError}</span>
              </div>
            ) : (
              <div className="camera-viewport">
                {cameraLoading && <div className="camera-loading">{t.startingCamera}</div>}
                <video ref={videoRef} playsInline muted className="camera-video" />
                <div className="camera-frame-guide" />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </div>
            )}
            <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center', marginTop: '10px' }}>
              {t.cameraHint}
            </p>
            {cameraError && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button
                  type="button"
                  className="btn-block-secondary"
                  onClick={() => setActiveTab('upload')}
                >
                  {t.uploadImageTab}
                </button>
                <button
                  type="button"
                  className="btn-block-secondary"
                  onClick={() => setActiveTab('paste')}
                >
                  {t.pasteQrTab}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Upload Image Tab */}
        {activeTab === 'upload' && (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="btn-block-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={20} />
              <span>{t.uploadQrBtn}</span>
            </button>
            <p style={{ fontSize: '13px', color: '#64748b', marginTop: '10px' }}>
              {t.uploadQrHint}
            </p>
            {uploadError && (
              <div className="alert-error" style={{ marginTop: '12px', textAlign: 'left' }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        )}

        {/* Paste / Demo QR Tab */}
        {activeTab === 'paste' && (
          <div>
            <form onSubmit={handlePasteSubmit}>
              <label
                htmlFor="paste-qr-input"
                style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}
              >
                {t.pasteQrLabel}
              </label>
              <input
                id="paste-qr-input"
                type="text"
                className="form-input"
                placeholder={t.pasteQrPlaceholder}
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                style={{ marginBottom: '10px' }}
              />
              {pasteError && (
                <div className="alert-error" style={{ marginBottom: '10px' }}>
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <span>{pasteError}</span>
                </div>
              )}
              <button type="submit" className="btn-block-primary">
                {t.useThisQr}
              </button>
            </form>

            <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
              <p style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
                {t.tryDemoQr}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {demoQrs.map((dq) => (
                  <button
                    key={dq.label}
                    type="button"
                    className="quick-chip"
                    style={{ fontSize: '13px', padding: '6px 12px' }}
                    onClick={() => {
                      const parsed = parseUpiQr(dq.uri);
                      if (parsed) onScanSuccess(parsed);
                    }}
                  >
                    {dq.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
