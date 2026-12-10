import { isIP } from 'node:net';
import { hostname as getHostname } from 'node:os';

const hostnameLabelRegexp = /^[A-Za-z0-9-]+$/;

function isValidSMTPAddressLiteral(hostname: string) {
  if (!hostname.startsWith('[') || !hostname.endsWith(']')) return false;

  const literal = hostname.slice(1, -1);
  if (!literal || literal.includes(' ')) return false;
  if (isIP(literal) === 4) return true;

  if (literal.startsWith('IPv6:')) {
    return isIP(literal.slice('IPv6:'.length)) === 6;
  }

  return false;
}

export function normalizeSMTPHeloHostname(hostname?: string) {
  if (!hostname) return undefined;

  const normalized = hostname.trim().replace(/\.$/, '');
  if (!normalized) return undefined;
  if (isValidSMTPAddressLiteral(normalized)) return normalized;
  if (normalized.length > 253) return undefined;

  const labels = normalized.split('.');
  for (const label of labels) {
    if (!label || label.length > 63) return undefined;
    if (
      !hostnameLabelRegexp.test(label) ||
      label.startsWith('-') ||
      label.endsWith('-')
    ) {
      return undefined;
    }
  }

  return normalized;
}

function readSystemHostname() {
  try {
    return getHostname();
  } catch {
    return '';
  }
}

export function resolveSMTPHeloHostname(configuredName: string) {
  const normalizedConfiguredName = normalizeSMTPHeloHostname(configuredName);
  if (normalizedConfiguredName) return normalizedConfiguredName;
  return normalizeSMTPHeloHostname(readSystemHostname());
}

const IMAGE_SIGNATURES: Array<{
  type: string;
  ext: string;
  match: (b: Buffer) => boolean;
}> = [
  {
    type: 'image/png',
    ext: 'png',
    match: b =>
      b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  },
  {
    type: 'image/jpeg',
    ext: 'jpg',
    match: b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    type: 'image/gif',
    ext: 'gif',
    match: b => b.subarray(0, 4).toString('latin1') === 'GIF8',
  },
  {
    type: 'image/webp',
    ext: 'webp',
    match: b =>
      b.subarray(0, 4).toString('latin1') === 'RIFF' &&
      b.subarray(8, 12).toString('latin1') === 'WEBP',
  },
];

/**
 * Formato de una imagen por sus primeros bytes. Los clientes de correo solo
 * muestran una imagen adjunta (cid:) si viene con su tipo; sin él, la muestran
 * rota y como archivo adjunto aparte.
 */
export function detectImageType(buffer: Buffer) {
  const found = IMAGE_SIGNATURES.find(signature => signature.match(buffer));
  return found ? { type: found.type, ext: found.ext } : null;
}
