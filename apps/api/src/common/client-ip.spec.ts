import type { Request, Response } from 'express';
import { clientIpFromWeb, trustProxy } from './client-ip';

const run = (secret: string | undefined, headers: Record<string, string>) => {
  const request = { ip: '10.0.0.1', get: (name: string) => headers[name] } as unknown as Request;
  let called = false;
  clientIpFromWeb(secret)(request, {} as Response, () => {
    called = true;
  });
  expect(called).toBe(true);
  return request.ip;
};

describe('trustProxy', () => {
  it('turns a hop count into a number and keeps names', () => {
    expect(trustProxy('1')).toBe(1);
    expect(trustProxy('loopback')).toBe('loopback');
    expect(trustProxy(undefined)).toBe('loopback');
  });
});

describe('clientIpFromWeb', () => {
  it('uses the visitor address when the secret matches', () => {
    expect(run('s3cret', { 'x-web-secret': 's3cret', 'x-web-client-ip': '196.188.1.2' })).toBe('196.188.1.2');
  });

  it('ignores the address without the right secret, a configured secret or a valid IP', () => {
    expect(run('s3cret', { 'x-web-secret': 'wrong!', 'x-web-client-ip': '196.188.1.2' })).toBe('10.0.0.1');
    expect(run('s3cret', { 'x-web-client-ip': '196.188.1.2' })).toBe('10.0.0.1');
    expect(run(undefined, { 'x-web-secret': '', 'x-web-client-ip': '196.188.1.2' })).toBe('10.0.0.1');
    expect(run('s3cret', { 'x-web-secret': 's3cret', 'x-web-client-ip': 'nope' })).toBe('10.0.0.1');
  });
});
