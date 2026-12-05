import { useEffect, useState } from "react";
import { Download, FileText, X } from "lucide-react";
import { api } from "../lib/api";
function formatDocumentSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function DocumentPreviewModal({
  providerId,
  document,
  onClose
}) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [mimeType, setMimeType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!providerId || !document) return;
    let cancelled = false;
    let activeUrl = null;
    setLoading(true);
    setError(null);
    setBlobUrl(null);
    api.fetchDocumentBlobUrl(providerId, document.id).then((res) => {
      if (cancelled) {
        URL.revokeObjectURL(res.blobUrl);
        return;
      }
      activeUrl = res.blobUrl;
      setBlobUrl(res.blobUrl);
      setMimeType(res.mimeType || document.mimeType);
    }).catch((err) => {
      if (!cancelled) {
        setError(err instanceof Error ? err.message : "Unable to preview document.");
      }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }
    };
  }, [providerId, document]);
  if (!providerId || !document) return null;
  const isPdf = (mimeType || document.mimeType) === "application/pdf";
  return <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="doc-preview-title"
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
  >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-teal-800" />
            <div className="min-w-0">
              <h2
    id="doc-preview-title"
    className="truncate font-display text-sm font-semibold text-slate-900"
  >
                {document.originalName}
              </h2>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {document.mimeType} · {formatDocumentSize(document.sizeBytes)} · Uploaded{" "}
                {new Date(document.uploadedAt).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {blobUrl && <a
    href={blobUrl}
    download={document.originalName}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </a>}
            <button
    type="button"
    onClick={onClose}
    aria-label="Close document preview"
    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-50 p-5">
          {loading ? <div className="flex h-64 items-center justify-center text-xs text-slate-500">
              Decrypting authenticated document stream...
            </div> : error ? <div
    role="alert"
    className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-800"
  >
              {error}
            </div> : blobUrl ? isPdf ? <iframe
    src={blobUrl}
    title={document.originalName}
    className="h-[68vh] w-full rounded-lg border border-slate-200 bg-white"
  /> : <div className="flex items-center justify-center">
                <img
    src={blobUrl}
    alt={document.originalName}
    className="max-h-[68vh] w-auto rounded-lg border border-slate-200 bg-white object-contain"
  />
              </div> : null}
        </div>
      </div>
    </div>;
}
export {
  DocumentPreviewModal,
  formatDocumentSize
};
