import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { classifyLoadFailure, classifyNetError, classifyStatus, detectWaf, isFailure, isWafSdkHost } from '../electron/error-classifier';
import { loadLevel } from '../src/types/loading';
import { startMockServer } from './mock-server/server';

describe('classifyStatus', () => {
  it('detects AWS WAF challenge and captcha only with the WAF header', () => {
    expect(classifyStatus(202, { 'x-amzn-waf-action': 'challenge' })).toBe('BROWSER_VERIFICATION');
    expect(classifyStatus(405, { 'X-Amzn-Waf-Action': 'CAPTCHA' })).toBe('HUMAN_VERIFICATION');
    expect(classifyStatus(202)).toBe('SUCCESS');
    expect(classifyStatus(405)).toBe('CLIENT_ERROR');
    expect(detectWaf(202, { 'x-amzn-waf-action': 'captcha' })).toBeUndefined();
  });

  it('maps error statuses', () => {
    expect(classifyStatus(401)).toBe('AUTH_ISSUE');
    expect(classifyStatus(403)).toBe('ACCESS_RESTRICTED');
    expect(classifyStatus(429)).toBe('RATE_LIMITED');
    expect(classifyStatus(500)).toBe('SERVER_ERROR');
    expect(classifyStatus(502)).toBe('GATEWAY_ERROR');
    expect(classifyStatus(503)).toBe('SERVICE_UNAVAILABLE');
    expect(classifyStatus(504)).toBe('GATEWAY_TIMEOUT');
    expect(classifyStatus(302)).toBe('REDIRECT');
  });

  it('treats verification as not a failure', () => {
    expect(isFailure('HUMAN_VERIFICATION')).toBe(false);
    expect(isFailure('GATEWAY_TIMEOUT')).toBe(true);
  });

  it('recognises WAF SDK hosts', () => {
    expect(isWafSdkHost('abc.token.awswaf.com')).toBe(true);
    expect(isWafSdkHost('awswaf.com.evil.com')).toBe(false);
  });
});

describe('network errors', () => {
  it('classifies Chromium and Node errors', () => {
    expect(classifyNetError('net::ERR_INTERNET_DISCONNECTED')).toBe('NETWORK_UNAVAILABLE');
    expect(classifyNetError('ECONNRESET')).toBe('NETWORK_UNAVAILABLE');
    expect(classifyNetError('net::ERR_TIMED_OUT')).toBe('TIMEOUT');
    expect(classifyNetError('net::ERR_ABORTED')).toBe('CANCELLED');
    expect(classifyLoadFailure(-106)).toBe('offline');
    expect(classifyLoadFailure(-202)).toBe('certificate');
  });
});

describe('loadLevel', () => {
  it('uses the 3 / 10 / 20 second thresholds', () => {
    expect(loadLevel(null)).toBe('IDLE');
    expect(loadLevel(2999)).toBe('NORMAL');
    expect(loadLevel(3000)).toBe('WAITING');
    expect(loadLevel(10000)).toBe('SLOW');
    expect(loadLevel(20000)).toBe('EXTENDED');
    expect(loadLevel(100, 504)).toBe('GATEWAY_TIMEOUT');
  });
});

describe('mock server', () => {
  let server: Awaited<ReturnType<typeof startMockServer>>;
  beforeAll(async () => {
    server = await startMockServer();
  });
  afterAll(() => server.close());

  const classify = async (path: string) => {
    const res = await fetch(server.url + path);
    await res.text();
    return classifyStatus(res.status, Object.fromEntries(res.headers));
  };

  it.each([
    ['/', 'SUCCESS'],
    ['/waf/challenge', 'BROWSER_VERIFICATION'],
    ['/waf/captcha', 'HUMAN_VERIFICATION'],
    ['/plain-202', 'SUCCESS'],
    ['/session-expired', 'AUTH_ISSUE'],
    ['/forbidden', 'ACCESS_RESTRICTED'],
    ['/rate-limited', 'RATE_LIMITED'],
    ['/error/500', 'SERVER_ERROR'],
    ['/error/502', 'GATEWAY_ERROR'],
    ['/error/503', 'SERVICE_UNAVAILABLE'],
    ['/error/504', 'GATEWAY_TIMEOUT'],
  ])('%s is classified as %s', async (path, expected) => {
    expect(await classify(path)).toBe(expected);
  });

  it('a dropped connection surfaces as a network error', async () => {
    const error = await fetch(`${server.url}/offline`).catch((e: Error & { cause?: { code?: string } }) => e);
    expect(error).toBeInstanceOf(Error);
    const code = (error as Error & { cause?: { code?: string } }).cause?.code ?? '';
    expect(['NETWORK_UNAVAILABLE', 'OTHER']).toContain(classifyNetError(code));
  });

  it('slow route takes at least the requested time', async () => {
    const start = Date.now();
    await (await fetch(`${server.url}/slow?ms=300`)).text();
    expect(Date.now() - start).toBeGreaterThanOrEqual(290);
  });

  it('rejects invalid booking references and accepts valid mock ones', async () => {
    const post = (reference: string) =>
      fetch(`${server.url}/booking/confirm`, { method: 'POST', body: JSON.stringify({ reference }) });
    expect((await post('nope')).status).toBe(400);
    const ok = await post('MOCK-123456');
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ status: 'CONFIRMED_ON_MOCK', reference: 'MOCK-123456' });
  });
});
