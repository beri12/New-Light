import { randomInt } from 'node:crypto';

// No 0/O, 1/I/L: references are read out over the phone.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** A short, human-friendly reference such as SV-7K3QXM. */
export function newReference(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) code += ALPHABET[randomInt(ALPHABET.length)];
  return `SV-${code}`;
}
