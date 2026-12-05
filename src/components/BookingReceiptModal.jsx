import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  Copy,
  ExternalLink,
  Printer,
  QrCode,
  X
} from "lucide-react";
import QRCode from "qrcode";
import { BOOKING_STATUS_META } from "../lib/bookingStatus";
function BookingReceiptModal({
  booking,
  providerVerified = false,
  onClose,
  onOpenPublicTrack
}) {
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [copied, setCopied] = useState(false);
  const trackingUrl = booking ? `${window.location.origin}/track/${encodeURIComponent(booking.code)}` : "";
  useEffect(() => {
    if (!booking) return;
    let active = true;
    setQrDataUrl(null);
    setCopied(false);
    QRCode.toDataURL(trackingUrl, {
      width: 192,
      margin: 1,
      color: { dark: "#0F172A", light: "#FFFFFF" }
    }).then((url) => {
      if (active) setQrDataUrl(url);
    }).catch(() => {
      if (active) setQrDataUrl(null);
    });
    return () => {
      active = false;
    };
  }, [booking, trackingUrl]);
  if (!booking) return null;
  const statusMeta = BOOKING_STATUS_META[booking.status];
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
    }
  };
  return <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="receipt-modal-title"
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
  >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <QrCode className="h-4 w-4 text-teal-800" />
            <h2
    id="receipt-modal-title"
    className="font-display text-base font-semibold text-slate-900"
  >
              Official Booking Receipt · {booking.code}
            </h2>
          </div>
          <button
    type="button"
    onClick={onClose}
    aria-label="Close booking receipt"
    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6 text-xs">
          {
    /* Receipt Summary & QR Block */
  }
          <div className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-12">
            <div className="space-y-3 sm:col-span-7">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Tracking Number
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {booking.code}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Service &amp; Fixed Rate
                </p>
                <p className="mt-0.5 font-display text-sm font-semibold text-slate-900">
                  {booking.serviceTitle}
                </p>
                <p className="mt-0.5 font-mono font-semibold text-teal-900 tabular-nums">
                  ${booking.priceUsd} USD ·{" "}
                  <span className="capitalize font-sans font-normal text-slate-600">
                    {booking.category} service
                  </span>
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  Current Status
                </p>
                <span
    className={`mt-1 inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.borderClass}`}
  >
                  {statusMeta.label}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-3 sm:col-span-5">
              {qrDataUrl ? <img
    src={qrDataUrl}
    alt={`QR code for public tracking ${booking.code}`}
    className="h-36 w-36 object-contain"
  /> : <div className="flex h-36 w-36 items-center justify-center text-[11px] text-slate-400">
                  Generating QR...
                </div>}
              <p className="mt-2 text-center text-[11px] font-medium text-slate-700">
                Scan for Public Tracking
              </p>
              <p className="mt-0.5 text-center text-[10px] text-slate-400">
                Shows limited status only
              </p>
            </div>
          </div>

          {
    /* Authenticated Receipt Details */
  }
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
            <div>
              <span className="text-slate-400">Customer</span>
              <p className="mt-0.5 font-medium text-slate-900">{booking.customerName}</p>
            </div>
            <div>
              <span className="text-slate-400">Specialist</span>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-medium text-slate-900">
                <span>{booking.providerName || "Open Verified Dispatch"}</span>
                {booking.providerName && providerVerified && <span className="inline-flex items-center gap-1 rounded border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-900">
                    <BadgeCheck className="h-3 w-3 text-teal-800" />
                    <span>Verified</span>
                  </span>}
              </div>
            </div>
            <div>
              <span className="text-slate-400">Scheduled Window</span>
              <p className="mt-0.5 font-mono text-slate-900 tabular-nums">
                {new Date(booking.scheduledAt).toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Service Address</span>
              <p className="mt-0.5 text-slate-900">{booking.address}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600">
            <span className="font-medium text-slate-800">Public QR Link:</span>{" "}
            <span className="break-all font-mono text-slate-600">{trackingUrl}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
    type="button"
    onClick={handleCopyLink}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
                {copied ? <Check className="h-3.5 w-3.5 text-teal-800" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Link Copied" : "Copy Link"}</span>
              </button>
              <button
    type="button"
    onClick={() => window.print()}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Receipt</span>
              </button>
            </div>

            <button
    type="button"
    onClick={() => {
      const code = booking.code;
      onClose();
      onOpenPublicTrack(code);
    }}
    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 whitespace-nowrap"
  >
              <span>Open Public Tracker</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>;
}
export {
  BookingReceiptModal
};
