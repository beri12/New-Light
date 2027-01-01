import { timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { NextFunction, Request, Response } from 'express';

/** Express reads the string "1" as an IP address, so hop counts must be numbers. */
export function trustProxy(value: string | undefined): string | number {
  if (!value) return 'loopback';
  return /^\d+$/.test(value) ? Number(value) : value;
}

/**
 * Visitors reach the API through the website, so on a hosted setup every
 * request seems to come from the website's servers and all visitors would share
 * one rate limit. The website sends the visitor's address with the secret both
 * sides share; without the right secret the headers are ignored.
 */
export function clientIpFromWeb(secret: string | undefined) {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const given = request.get('x-web-secret');
    const ip = request.get('x-web-client-ip');
    if (secret && given && ip && isIP(ip)) {
      const a = Buffer.from(given);
      const b = Buffer.from(secret);
      if (a.length === b.length && timingSafeEqual(a, b)) {
        Object.defineProperty(request, 'ip', { value: ip, configurable: true });
      }
    }
    next();
  };
}
