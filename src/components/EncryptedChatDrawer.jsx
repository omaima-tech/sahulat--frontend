import { useCallback, useEffect, useState } from "react";
import { Eye, Lock, Send, X } from "lucide-react";
import { api } from "../lib/api";
import {
  computeFingerprint,
  decryptMessageWithKey,
  encryptMessageForPeer,
  ensureDeviceKeyPair
} from "../lib/crypto";
function EncryptedChatDrawer({
  booking,
  currentUser,
  onlineUserIds,
  incomingMessages,
  onClose
}) {
  const [rows, setRows] = useState([]);
  const [peerKey, setPeerKey] = useState(null);
  const [myKeyFingerprint, setMyKeyFingerprint] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [inspectId, setInspectId] = useState(null);
  const peerId = booking ? currentUser.id === booking.customerId ? booking.providerId : booking.customerId : null;
  const peerName = booking ? currentUser.id === booking.customerId ? booking.providerName || "Assigned Specialist" : booking.customerName : "";
  const peerOnline = peerId ? onlineUserIds.includes(peerId) : false;
  const decryptAll = useCallback(
    async (items) => {
      const myKey = await ensureDeviceKeyPair(currentUser.email);
      setMyKeyFingerprint(myKey.fingerprint);
      const out = [];
      for (const msg of items) {
        const res = await decryptMessageWithKey(currentUser.id, myKey.privateKey, msg);
        out.push({ raw: msg, text: res.text, decrypted: res.ok });
      }
      setRows(out);
    },
    [currentUser.email, currentUser.id]
  );
  useEffect(() => {
    if (!booking || !peerId) return;
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.listMessages(booking._id), api.getPeerKey(peerId)]).then(async ([msgRes, keyRes]) => {
      if (!active) return;
      setPeerKey({
        name: keyRes.name,
        publicKeyJwk: keyRes.publicKeyJwk,
        fingerprint: keyRes.keyFingerprint
      });
      await decryptAll(msgRes.messages);
    }).catch((err) => {
      if (active) {
        setError(err instanceof Error ? err.message : "Unable to initialize encrypted channel.");
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [booking, peerId, decryptAll]);
  useEffect(() => {
    if (!booking || incomingMessages.length === 0) return;
    const forThisBooking = incomingMessages.filter((m) => m.bookingId === booking._id);
    if (forThisBooking.length === 0) return;
    (async () => {
      const myKey = await ensureDeviceKeyPair(currentUser.email);
      for (const msg of forThisBooking) {
        const res = await decryptMessageWithKey(currentUser.id, myKey.privateKey, msg);
        setRows((prev) => {
          if (prev.some((r) => r.raw._id === msg._id)) return prev;
          return [...prev, { raw: msg, text: res.text, decrypted: res.ok }];
        });
      }
    })();
  }, [booking, incomingMessages, currentUser.email, currentUser.id]);
  if (!booking) return null;
  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !peerId) return;
    setSending(true);
    setError(null);
    try {
      const myKey = await ensureDeviceKeyPair(currentUser.email);
      let activePeerJwk = peerKey?.publicKeyJwk ?? null;
      if (!activePeerJwk) {
        const refreshed = await api.getPeerKey(peerId);
        activePeerJwk = refreshed.publicKeyJwk;
        setPeerKey({
          name: refreshed.name,
          publicKeyJwk: refreshed.publicKeyJwk,
          fingerprint: refreshed.keyFingerprint
        });
      }
      if (!activePeerJwk) {
        throw new Error("Recipient has not published an ECDH device key yet. Ask them to sign in.");
      }
      const { ciphertext, iv } = await encryptMessageForPeer(
        myKey.privateKey,
        activePeerJwk,
        trimmed
      );
      const fingerprint = await computeFingerprint(activePeerJwk);
      const res = await api.sendEncryptedMessage(booking._id, {
        ciphertext,
        iv,
        senderPublicKeyJwk: myKey.publicKeyJwk,
        recipientPublicKeyJwk: activePeerJwk,
        keyFingerprint: fingerprint
      });
      setRows((prev) => {
        if (prev.some((r) => r.raw._id === res.message._id)) return prev;
        return [...prev, { raw: res.message, text: trimmed, decrypted: true }];
      });
      setDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to encrypt and send message.");
    } finally {
      setSending(false);
    }
  };
  return <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="e2ee-drawer-title"
    className="fixed inset-0 z-50 flex justify-end bg-slate-950/45"
  >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
              <Lock className="h-3.5 w-3.5" />
              <span>End-to-End Encrypted · {booking.code}</span>
            </div>
            <h2 id="e2ee-drawer-title" className="mt-1 font-display text-base font-semibold text-slate-900">
              {peerName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {peerOnline ? "Live socket connected" : "Offline \u2014 encrypted history synced"}
            </p>
          </div>
          <button
    type="button"
    onClick={onClose}
    aria-label="Close encrypted chat"
    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-[11px] text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <span>Your Key</span>
            <span className="font-mono tabular-nums text-slate-800">{myKeyFingerprint || "Loading..."}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span>Peer Key</span>
            <span className="font-mono tabular-nums text-slate-800">
              {peerKey?.fingerprint || "Awaiting peer key"}
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {loading ? <div className="space-y-3">
              <div className="h-12 w-3/4 rounded-lg bg-slate-100" />
              <div className="ml-auto h-12 w-2/3 rounded-lg bg-slate-100" />
            </div> : rows.length === 0 ? <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              Messages sent here are encrypted in your browser with AES-256-GCM before leaving your
              device. Neither the server nor administrators can read message contents.
            </div> : rows.map(({ raw, text, decrypted }) => {
    const isMine = raw.senderId === currentUser.id;
    const isInspecting = inspectId === raw._id;
    return <div
      key={raw._id}
      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
    >
                  <div
      className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm ${isMine ? "bg-teal-800 text-white" : "border border-slate-200 bg-slate-50 text-slate-900"}`}
    >
                    <p className={!decrypted ? "italic opacity-80" : ""}>{text}</p>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                    <span>{raw.senderName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(raw.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    })}
                    </span>
                    <button
      type="button"
      onClick={() => setInspectId(isInspecting ? null : raw._id)}
      className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
    >
                      <Eye className="h-3 w-3" />
                      <span>{isInspecting ? "Hide Ciphertext" : "Ciphertext"}</span>
                    </button>
                  </div>
                  {isInspecting && <div className="mt-1.5 w-full max-w-[90%] rounded-lg border border-slate-200 bg-slate-900 p-2.5 font-mono text-[10px] text-slate-200 break-all">
                      <div>IV: {raw.iv}</div>
                      <div className="mt-1">AES-GCM: {raw.ciphertext}</div>
                    </div>}
                </div>;
  })}
        </div>

        {error && <div className="mx-5 mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </div>}

        <form onSubmit={handleSend} className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-2">
            <input
    type="text"
    value={draft}
    onChange={(e) => setDraft(e.target.value)}
    disabled={!peerId || sending}
    placeholder={peerId ? "Write an encrypted message..." : "Waiting for specialist assignment"}
    className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none disabled:bg-slate-50"
  />
            <button
    type="submit"
    disabled={!peerId || sending || !draft.trim()}
    aria-label="Send encrypted message"
    className="inline-flex items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
  >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>;
}
export {
  EncryptedChatDrawer
};
