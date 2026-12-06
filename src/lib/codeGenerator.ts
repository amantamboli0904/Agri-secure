import QRCode from 'qrcode';

// Unambiguous alphanumeric alphabet (excludes 0, O, 1, I to avoid farmer reading errors)
const CODE_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a unique random 12-character alphanumeric scratch code using Web Crypto.
 */
export function generateScratchCode(existingCodes?: Set<string>): string {
  let attempt = 0;
  while (attempt < 50) {
    let code = '';
    const randomValues = new Uint32Array(12);
    window.crypto.getRandomValues(randomValues);
    for (let i = 0; i < 12; i++) {
      code += CODE_CHARSET[randomValues[i] % CODE_CHARSET.length];
    }
    if (!existingCodes || !existingCodes.has(code)) {
      existingCodes?.add(code);
      return code;
    }
    attempt++;
  }
  throw new Error('Failed to generate unique scratch code.');
}

export async function generatePacketQrDataUrl(encryptedPayload: string): Promise<string> {
  return QRCode.toDataURL(encryptedPayload, {
    width: 240,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#142319',
      light: '#FFFFFF',
    },
  });
}

export function formatScratchCodeDisplay(code: string): string {
  const clean = code.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  return clean.replace(/(.{4})(?=.)/g, '$1-');
}
