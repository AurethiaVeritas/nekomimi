import { createHash } from 'node:crypto';

const UUID_NAMESPACE = '699d9c07-b965-4399-bafd-18a3cacf073c';
const HEX_RADIX = 16;
const UUID_BYTE_LENGTH = 16;
const UUID_VERSION_BYTE_INDEX = 6;
const UUID_VARIANT_BYTE_INDEX = 8;
const UUID_VERSION_5_FLAG = 0x50;
const UUID_VARIANT_RFC4122_FLAG = 0x80;

const hexToBytes = (hex: string): Uint8Array => {
  const clean = hex.replace(/-/g, '');
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), HEX_RADIX);
  }
  return bytes;
};

const bytesToUuid = (bytes: Uint8Array): string => {
  const hex = Array.from(bytes).map((b) => b.toString(HEX_RADIX).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const namespaceBytes = hexToBytes(UUID_NAMESPACE);

export const nameToUUID = (name: string): string => {
  const hash = createHash('sha1');
  hash.update(namespaceBytes);
  hash.update(Buffer.from(name, 'utf8'));
  const digest = hash.digest();
  digest[UUID_VERSION_BYTE_INDEX] = (digest[UUID_VERSION_BYTE_INDEX] & 0x0f) | UUID_VERSION_5_FLAG; // version 5
  digest[UUID_VARIANT_BYTE_INDEX] = (digest[UUID_VARIANT_BYTE_INDEX] & 0x3f) | UUID_VARIANT_RFC4122_FLAG; // variant RFC4122
  return bytesToUuid(digest.subarray(0, UUID_BYTE_LENGTH));
};

/**
 * Returns whether a string contains an ASCII letter.
 */
export const hasLetter = (str: string): boolean => /[A-Za-z]/.test(str);
