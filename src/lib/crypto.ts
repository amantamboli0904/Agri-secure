import CryptoJS from 'crypto-js';
import type { QrDecryptedPayload } from '../types';

const QR_AES_SECRET = 'AgriSecure-IN-2026-AES256-Key!#94';

export function encryptQrPayload(payload: QrDecryptedPayload): string {
  const jsonString = JSON.stringify({
    productId: payload.productId,
    batchNumber: payload.batchNumber,
  });
  return CryptoJS.AES.encrypt(jsonString, QR_AES_SECRET).toString();
}

export function decryptQrPayload(encryptedText: string): QrDecryptedPayload | null {
  try {
    const trimmed = encryptedText.trim();
    if (!trimmed) return null;

    const bytes = CryptoJS.AES.decrypt(trimmed, QR_AES_SECRET);
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedString) return null;

    const parsed = JSON.parse(decryptedString) as Partial<QrDecryptedPayload>;
    if (
      typeof parsed.productId === 'string' &&
      parsed.productId.length > 0 &&
      typeof parsed.batchNumber === 'string' &&
      parsed.batchNumber.length > 0
    ) {
      return {
        productId: parsed.productId,
        batchNumber: parsed.batchNumber,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeScratchCode(raw: string): string {
  return raw.replace(/[^A-Z0-9]/gi, '').toUpperCase();
}

export function computeScratchHash(productId: string, rawCode: string): string {
  const normalized = normalizeScratchCode(rawCode);
  return CryptoJS.SHA256(`${productId}:${normalized}`).toString(CryptoJS.enc.Hex);
}

export function computePacketId(productId: string, rawCode: string): string {
  return `pkt_${computeScratchHash(productId, rawCode).slice(0, 32)}`;
}

