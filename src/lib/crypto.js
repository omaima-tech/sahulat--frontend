const DB_NAME = "sahulat_e2ee_keystore";
const STORE_NAME = "ecdh_keys";
function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
function openKeyStore() {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "keyId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}
async function readStoredKey(keyId) {
  const db = await openKeyStore();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(keyId);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => resolve(null);
  });
}
async function writeStoredKey(record) {
  const db = await openKeyStore();
  if (!db) return;
  await new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}
async function computeFingerprint(jwk) {
  const canonical = `${jwk.kty}:${jwk.crv}:${jwk.x}:${jwk.y}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}`;
}
async function generateIdentityKeyPair() {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    false,
    ["deriveKey"]
  );
  const exported = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const publicKeyJwk = {
    kty: "EC",
    crv: "P-256",
    x: exported.x || "",
    y: exported.y || "",
    ext: true
  };
  const fingerprint = await computeFingerprint(publicKeyJwk);
  return {
    publicKeyJwk,
    privateKey: pair.privateKey,
    fingerprint
  };
}
async function ensureDeviceKeyPair(emailOrId) {
  const keyId = `id:${emailOrId.toLowerCase()}`;
  const existing = await readStoredKey(keyId);
  if (existing && existing.privateKey && existing.publicKeyJwk) {
    return existing;
  }
  const generated = await generateIdentityKeyPair();
  const record = { keyId, ...generated };
  await writeStoredKey(record);
  return record;
}
async function rotateDeviceKeyPair(emailOrId) {
  const keyId = `id:${emailOrId.toLowerCase()}`;
  const generated = await generateIdentityKeyPair();
  const record = { keyId, ...generated };
  await writeStoredKey(record);
  return record;
}
async function importPeerPublicKey(jwk) {
  return crypto.subtle.importKey(
    "jwk",
    { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, ext: true },
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );
}
async function deriveSharedAesKey(myPrivateKey, peerPublicKeyJwk) {
  const peerKey = await importPeerPublicKey(peerPublicKeyJwk);
  return crypto.subtle.deriveKey(
    { name: "ECDH", public: peerKey },
    myPrivateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}
async function encryptMessageForPeer(myPrivateKey, peerPublicKeyJwk, plaintext) {
  const aesKey = await deriveSharedAesKey(myPrivateKey, peerPublicKeyJwk);
  const ivBytes = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const encryptedBuf = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: ivBytes },
    aesKey,
    encoded
  );
  return {
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
    iv: bytesToBase64(ivBytes)
  };
}
async function decryptMessageWithKey(myUserId, myPrivateKey, message) {
  try {
    const peerJwk = message.senderId === myUserId ? message.recipientPublicKeyJwk : message.senderPublicKeyJwk;
    const aesKey = await deriveSharedAesKey(myPrivateKey, peerJwk);
    const ivBytes = base64ToBytes(message.iv);
    const cipherBytes = base64ToBytes(message.ciphertext);
    const decryptedBuf = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: ivBytes
      },
      aesKey,
      cipherBytes
    );
    return { ok: true, text: new TextDecoder().decode(decryptedBuf) };
  } catch {
    return {
      ok: false,
      text: "Encrypted with an earlier device keypair (private key unavailable on this browser)."
    };
  }
}
export {
  computeFingerprint,
  decryptMessageWithKey,
  encryptMessageForPeer,
  ensureDeviceKeyPair,
  generateIdentityKeyPair,
  rotateDeviceKeyPair
};
