import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode } from 'lucide-react';

export function buildTrackingUrl(trackingCode) {
  if (typeof window === 'undefined') {
    return `?track=${encodeURIComponent(trackingCode)}#qr-tracking`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?track=${encodeURIComponent(trackingCode)}#qr-tracking`;
}

export function QrCodeBadge({
  trackingCode,
  lang = 'en',
  size = 148,
  compact = false,
}) {
  const isUr = lang === 'ur';
  const [dataUrl, setDataUrl] = useState(null);
  const [copied, setCopied] = useState(false);

  const trackingUrl = buildTrackingUrl(trackingCode);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(trackingUrl, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#14231F',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [trackingUrl, size]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `sahulat-track-${trackingCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className={`rounded-xl border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] ${
        compact ? 'p-3 flex items-center gap-3' : 'p-4 flex flex-col sm:flex-row items-center gap-4'
      }`}
    >
      {/* Crisp white quiet-zone wrapper ensures camera scannability in both light and dark modes */}
      <div
        className="shrink-0 rounded-lg bg-white p-2 border border-neutral-200 shadow-xs flex items-center justify-center"
        style={{ width: size + 16, height: size + 16 }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR tracking code for ${trackingCode}`}
            width={size}
            height={size}
            className="block rounded-xs"
          />
        ) : (
          <QrCode className="w-8 h-8 text-neutral-400" aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 min-w-0 text-start space-y-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#0E6B53] dark:text-[#5FD1B0]">
            {isUr ? 'کیو آر ٹریکنگ پاس' : 'QR Dispatch Pass'}
          </span>
          <p className="font-mono text-base sm:text-lg font-bold text-[#14231F] dark:text-white tracking-wide break-all">
            {trackingCode}
          </p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 leading-relaxed">
            {isUr
              ? 'اپنے کام کے مراحل براہِ راست چیک کرنے کے لیے اس کیو آر کوڈ کو اسکین کریں یا کوڈ کاپی کریں۔'
              : 'Scan with any phone camera or enter this code in the Portal to check live engineering milestones.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] text-xs font-medium text-[#14231F] dark:text-white hover:border-[#0E6B53] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                <span>{isUr ? 'کوڈ کاپی ہو گیا' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'کوڈ کاپی کریں' : 'Copy Code'}</span>
              </>
            )}
          </button>

          {dataUrl && (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isUr ? 'کیو آر محفوظ کریں' : 'Save QR PNG'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
